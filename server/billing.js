import { protectedProcedure, router } from "./_core/trpc.js";
import { ENV } from "./_core/env.js";
import * as db from "./db.js";
import { TRPCError } from "@trpc/server";
const FREE_INVOICE_LIMIT = 5;
async function getStripe() {
  if (!ENV.stripeSecretKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Stripe is not configured. Please contact support."
    });
  }
  const Stripe = (await import("stripe")).default;
  return new Stripe(ENV.stripeSecretKey, { apiVersion: "2026-04-22.dahlia" });
}
const billingRouter = router({
  /**
   * Returns the current user's subscription row (or a synthetic free record).
   * The client uses this to show plan status and upgrade prompts.
   */
  getSubscription: protectedProcedure.query(async ({ ctx }) => {
    const sub = await db.getSubscriptionByUserId(ctx.user.id);
    if (!sub) {
      return {
        plan: "free",
        status: "active",
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        invoiceCount: await db.countInvoicesByUserId(ctx.user.id),
        invoiceLimit: FREE_INVOICE_LIMIT
      };
    }
    return {
      plan: sub.plan,
      status: sub.status,
      currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
      cancelAtPeriodEnd: Boolean(sub.cancelAtPeriodEnd),
      invoiceCount: await db.countInvoicesByUserId(ctx.user.id),
      invoiceLimit: sub.plan === "pro" ? null : FREE_INVOICE_LIMIT
    };
  }),
  /**
   * Creates a Stripe Checkout session and returns the URL.
   * The client redirects to this URL to complete payment.
   */
  createCheckout: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ENV.stripeProPriceId) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Stripe Pro plan is not configured. Please contact support."
      });
    }
    if (!ENV.appBaseUrl) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Application base URL is not configured."
      });
    }
    const stripe = await getStripe();
    let customerId;
    const existingSub = await db.getSubscriptionByUserId(ctx.user.id);
    if (existingSub?.stripeCustomerId) {
      customerId = existingSub.stripeCustomerId;
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer: customerId,
      customer_email: customerId ? void 0 : ctx.user.email ?? void 0,
      line_items: [{ price: ENV.stripeProPriceId, quantity: 1 }],
      success_url: `${ENV.appBaseUrl}/dashboard?upgrade=success`,
      cancel_url: `${ENV.appBaseUrl}/dashboard?upgrade=cancelled`,
      metadata: { userId: String(ctx.user.id) },
      subscription_data: {
        metadata: { userId: String(ctx.user.id) }
      }
    });
    if (!session.url) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create checkout session"
      });
    }
    return { url: session.url };
  }),
  /**
   * Creates a Stripe Customer Portal session so the user can manage their
   * subscription, update payment methods, download invoices, etc.
   */
  createPortal: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ENV.appBaseUrl) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Application base URL is not configured."
      });
    }
    const stripe = await getStripe();
    const sub = await db.getSubscriptionByUserId(ctx.user.id);
    if (!sub?.stripeCustomerId) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "No active subscription found. Please subscribe first."
      });
    }
    const session = await stripe.billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: `${ENV.appBaseUrl}/dashboard`
    });
    return { url: session.url };
  }),
  /**
   * Cancel the user's subscription at the end of the current billing period.
   * The subscription remains active until currentPeriodEnd.
   */
  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    const stripe = await getStripe();
    const sub = await db.getSubscriptionByUserId(ctx.user.id);
    if (!sub?.stripeSubscriptionId) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "No active subscription to cancel"
      });
    }
    await stripe.subscriptions.update(sub.stripeSubscriptionId, {
      cancel_at_period_end: true
    });
    await db.upsertSubscription(ctx.user.id, { cancelAtPeriodEnd: 1 });
    return { success: true };
  })
});
async function handleStripeWebhook({
  headers,
  body
}) {
  if (!ENV.stripeSecretKey || !ENV.stripeWebhookSecret) {
    console.warn("[Stripe Webhook] Stripe not configured \u2014 skipping.");
    return { status: 400, body: "Stripe not configured" };
  }
  const StripeLib = (await import("stripe")).default;
  const stripe = new StripeLib(ENV.stripeSecretKey, { apiVersion: "2026-04-22.dahlia" });
  const sig = headers["stripe-signature"];
  if (!sig || Array.isArray(sig)) {
    return { status: 400, body: "Missing or invalid stripe-signature header" };
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, ENV.stripeWebhookSecret);
  } catch (err) {
    console.error("[Stripe Webhook] Signature verification failed:", err);
    return { status: 400, body: `Webhook Error: ${String(err)}` };
  }
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId ? parseInt(session.metadata.userId, 10) : null;
        if (userId && session.subscription) {
          const sub = await stripe.subscriptions.retrieve(session.subscription);
          await db.upsertSubscription(userId, {
            stripeCustomerId: session.customer,
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items.data[0]?.price.id ?? null,
            plan: "pro",
            status: sub.status,
            currentPeriodEnd: new Date(sub.current_period_end * 1e3),
            cancelAtPeriodEnd: sub.cancel_at_period_end ? 1 : 0
          });
        }
        break;
      }
      case "customer.subscription.updated": {
        const sub = event.data.object;
        const userId = sub.metadata?.userId ? parseInt(sub.metadata.userId, 10) : null;
        const existing = await db.getSubscriptionByStripeSubscriptionId(sub.id);
        const resolvedUserId = userId ?? existing?.userId ?? null;
        if (resolvedUserId) {
          const isPro = sub.status === "active" || sub.status === "trialing";
          await db.upsertSubscription(resolvedUserId, {
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items.data[0]?.price.id ?? null,
            plan: isPro ? "pro" : "free",
            status: sub.status,
            currentPeriodEnd: new Date(sub.current_period_end * 1e3),
            cancelAtPeriodEnd: sub.cancel_at_period_end ? 1 : 0
          });
        }
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const existing = await db.getSubscriptionByStripeSubscriptionId(sub.id);
        if (existing) {
          await db.upsertSubscription(existing.userId, {
            plan: "free",
            status: "canceled",
            cancelAtPeriodEnd: 0
          });
        }
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object;
        const subId = inv.subscription;
        if (subId) {
          const existing = await db.getSubscriptionByStripeSubscriptionId(subId);
          if (existing) {
            await db.upsertSubscription(existing.userId, { status: "past_due" });
          }
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error("[Stripe Webhook] Handler error:", err);
    return { status: 500, body: "Internal webhook handler error" };
  }
  return { status: 200, body: JSON.stringify({ received: true }) };
}
export {
  FREE_INVOICE_LIMIT,
  billingRouter,
  handleStripeWebhook
};
