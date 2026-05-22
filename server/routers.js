import { COOKIE_NAME, ONE_YEAR_MS } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies.js";
import { systemRouter } from "./_core/systemRouter.js";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc.js";
import { z } from "zod";
import * as db from "./db.js";
import { billingRouter, FREE_INVOICE_LIMIT } from "./billing.js";
import { registerUser, loginUser } from "./auth.js";
import { SignJWT } from "jose";
const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    register: publicProcedure.input(z.object({
      name: z.string().min(2, "Name must be at least 2 characters"),
      email: z.string().email("Invalid email address"),
      password: z.string().min(8, "Password must be at least 8 characters")
    })).mutation(async ({ ctx, input }) => {
      const user = await registerUser(input);
      const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "");
      const token = await new SignJWT({ openId: user.openId, name: user.name }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1y").sign(secret);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      return { success: true, user: { id: user.id, name: user.name, email: user.email } };
    }),
    login: publicProcedure.input(z.object({
      email: z.string().email(),
      password: z.string().min(1)
    })).mutation(async ({ ctx, input }) => {
      const user = await loginUser(input);
      const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "");
      const token = await new SignJWT({ openId: user.openId, name: user.name }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1y").sign(secret);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      return { success: true, user: { id: user.id, name: user.name, email: user.email } };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    })
  }),
  invoices: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getInvoicesByUserId(ctx.user.id);
    }),
    listFiltered: protectedProcedure.input(z.object({
      status: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional()
    })).query(async ({ ctx, input }) => {
      return await db.getInvoicesByUserIdFiltered(ctx.user.id, input);
    }),
    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      return await db.getInvoiceById(input.id, ctx.user.id);
    }),
    getWithRows: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.id, ctx.user.id);
      if (!invoice) return null;
      const serviceRows = await db.getServiceRowsByInvoiceId(input.id);
      return { ...invoice, serviceRows };
    }),
    create: protectedProcedure.input(z.any()).mutation(async ({ ctx, input }) => {
      const sub = await db.getSubscriptionByUserId(ctx.user.id);
      const isPro = sub?.plan === "pro" && ["active", "trialing"].includes(sub?.status ?? "");
      if (!isPro) {
        const invoiceCount = await db.countInvoicesByUserId(ctx.user.id);
        if (invoiceCount >= FREE_INVOICE_LIMIT) {
          throw new Error(
            `Free plan limit reached (${FREE_INVOICE_LIMIT} invoices). Please upgrade to Pro to create unlimited invoices.`
          );
        }
      }
      const invoiceData = { ...input.invoice, userId: ctx.user.id };
      const [result] = await db.createInvoice(invoiceData);
      const invoiceId = result.insertId;
      if (input.serviceRows && Array.isArray(input.serviceRows)) {
        for (const row of input.serviceRows) {
          await db.createServiceRow({ ...row, invoiceId });
        }
      }
      await db.createAuditLog({
        userId: ctx.user.id,
        invoiceId,
        action: "created",
        changes: JSON.stringify({ invoiceNumber: invoiceData.invoiceNumber, status: invoiceData.status ?? "Draft" }),
        performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
      });
      return { id: invoiceId };
    }),
    update: protectedProcedure.input(z.any()).mutation(async ({ ctx, input }) => {
      const before = await db.getInvoiceById(input.id, ctx.user.id);
      await db.updateInvoice(input.id, ctx.user.id, input.invoice);
      if (input.serviceRows) {
        await db.deleteServiceRowsByInvoiceId(input.id);
        for (const row of input.serviceRows) {
          await db.createServiceRow({ ...row, invoiceId: input.id });
        }
      }
      const changedFields = [];
      if (before && input.invoice) {
        const trackFields = ["status", "invoiceDate", "totalAmount", "totalHours", "clientName", "providerName"];
        for (const field of trackFields) {
          const bVal = before[field];
          const aVal = input.invoice[field];
          if (aVal !== void 0 && String(bVal) !== String(aVal)) {
            changedFields.push({ field, before: bVal, after: aVal });
          }
        }
      }
      const action = changedFields.some((f) => f.field === "status") ? "status_changed" : "updated";
      await db.createAuditLog({
        userId: ctx.user.id,
        invoiceId: input.id,
        action,
        changes: changedFields.length > 0 ? JSON.stringify(changedFields) : null,
        performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
      });
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.id, ctx.user.id);
      await db.deleteServiceRowsByInvoiceId(input.id);
      await db.deleteInvoice(input.id, ctx.user.id);
      await db.createAuditLog({
        userId: ctx.user.id,
        invoiceId: input.id,
        action: "deleted",
        changes: invoice ? JSON.stringify({ invoiceNumber: invoice.invoiceNumber, status: invoice.status }) : null,
        performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
      });
      return { success: true };
    }),
    sendEmail: protectedProcedure.input(z.object({
      invoiceId: z.number(),
      recipientEmail: z.string().email(),
      message: z.string().optional()
    })).mutation(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.invoiceId, ctx.user.id);
      if (!invoice) throw new Error("Invoice not found or access denied");
      const userSettings = await db.getSettingsByUserId(ctx.user.id);
      const providerName = invoice.providerName || userSettings?.bizName || "Your Provider";
      const currency = invoice.currency || "AUD";
      const { sendInvoiceEmail } = await import("./email.js");
      const result = await sendInvoiceEmail({
        to: input.recipientEmail,
        // client's real email address
        providerName,
        providerEmail: invoice.providerEmail || ctx.user.email || "",
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate: invoice.invoiceDate,
        totalAmount: String(invoice.totalAmount || "0"),
        currency,
        clientName: invoice.clientName || "Client",
        customMessage: input.message
      });
      const status = result.success ? "Sent" : "Failed";
      await db.createEmailLog({
        invoiceId: input.invoiceId,
        userId: ctx.user.id,
        recipientEmail: input.recipientEmail,
        status
      });
      if (!result.success) {
        throw new Error(`Email delivery failed: ${result.error ?? "Unknown error"}. The attempt has been logged.`);
      }
      await db.createAuditLog({
        userId: ctx.user.id,
        invoiceId: input.invoiceId,
        action: "emailed",
        changes: JSON.stringify({ recipientEmail: input.recipientEmail, status, messageId: result.messageId }),
        performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
      });
      return { success: true, status, messageId: result.messageId };
    }),
    getEmailLogs: protectedProcedure.input(z.object({ invoiceId: z.number() })).query(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.invoiceId, ctx.user.id);
      if (!invoice) throw new Error("Invoice not found or access denied");
      return await db.getEmailLogsByInvoiceId(input.invoiceId, ctx.user.id);
    }),
    updateSignatures: protectedProcedure.input(z.object({
      id: z.number(),
      clientSignatureData: z.string().nullable().optional(),
      providerSignatureData: z.string().nullable().optional()
    })).mutation(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.id, ctx.user.id);
      if (!invoice) throw new Error("Invoice not found or access denied");
      const updateData = {};
      if (input.clientSignatureData !== void 0) updateData.clientSignatureData = input.clientSignatureData ?? null;
      if (input.providerSignatureData !== void 0) updateData.providerSignatureData = input.providerSignatureData ?? null;
      await db.updateInvoice(input.id, ctx.user.id, updateData);
      const sigFields = Object.keys(updateData);
      await db.createAuditLog({
        userId: ctx.user.id,
        invoiceId: input.id,
        action: "signed",
        changes: JSON.stringify({ fields: sigFields }),
        performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
      });
      return { success: true };
    }),
    generatePDF: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.id, ctx.user.id);
      if (!invoice) {
        throw new Error("Invoice not found or access denied");
      }
      const serviceRows = await db.getServiceRowsByInvoiceId(input.id);
      const userSettings = await db.getSettingsByUserId(ctx.user.id);
      const invoiceData = {
        ...invoice,
        bizName: userSettings?.bizName ?? null,
        logoUrl: userSettings?.logoUrl ?? null,
        colorTheme: userSettings?.colorTheme ?? "#2c5f2e",
        currency: invoice.currency ?? userSettings?.currency ?? "AUD"
      };
      let logoBuffer = null;
      if (userSettings?.logoUrl) {
        try {
          const { storagePut } = await import("./storage.js");
          void storagePut;
          const response = await fetch(userSettings.logoUrl);
          if (response.ok) {
            const arrayBuf = await response.arrayBuffer();
            logoBuffer = Buffer.from(arrayBuf);
          }
        } catch {
        }
      }
      const { generateInvoicePDF } = await import("./pdf.js");
      const pdfBuffer = await generateInvoicePDF({
        invoice: invoiceData,
        serviceRows,
        logoBuffer
      });
      await db.createAuditLog({
        userId: ctx.user.id,
        invoiceId: input.id,
        action: "pdf_generated",
        changes: JSON.stringify({ filename: `invoice-${invoice.invoiceNumber}.pdf` }),
        performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
      });
      return {
        base64: pdfBuffer.toString("base64"),
        filename: `invoice-${invoice.invoiceNumber}.pdf`
      };
    }),
    getAuditLog: protectedProcedure.input(z.object({ invoiceId: z.number() })).query(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.invoiceId, ctx.user.id);
      if (!invoice) throw new Error("Invoice not found or access denied");
      return await db.getAuditLogsByInvoiceId(input.invoiceId, ctx.user.id);
    })
  }),
  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      let userSettings = await db.getSettingsByUserId(ctx.user.id);
      if (!userSettings) {
        await db.createSettings({ userId: ctx.user.id });
        userSettings = await db.getSettingsByUserId(ctx.user.id);
      }
      return userSettings;
    }),
    update: protectedProcedure.input(z.any()).mutation(async ({ ctx, input }) => {
      await db.updateSettings(ctx.user.id, input);
      return { success: true };
    }),
    uploadLogo: protectedProcedure.input(z.object({
      fileBase64: z.string(),
      fileName: z.string(),
      mimeType: z.string().regex(/^image\/(png|jpeg|jpg|gif|webp|svg\+xml)$/, "Only image files are allowed")
    })).mutation(async ({ ctx, input }) => {
      const { storagePut } = await import("./storage.js");
      const buffer = Buffer.from(input.fileBase64, "base64");
      const ext = input.fileName.split(".").pop() || "png";
      const key = `logos/user_${ctx.user.id}/logo.${ext}`;
      const { url } = await storagePut(key, buffer, input.mimeType);
      await db.updateSettings(ctx.user.id, { logoUrl: url });
      return { logoUrl: url };
    })
  }),
  clients: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getClientsByUserId(ctx.user.id);
    }),
    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      return await db.getClientById(input.id, ctx.user.id);
    }),
    create: protectedProcedure.input(z.any()).mutation(async ({ ctx, input }) => {
      const result = await db.createClient({ ...input, userId: ctx.user.id });
      return { id: result.insertId };
    }),
    update: protectedProcedure.input(z.any()).mutation(async ({ ctx, input }) => {
      await db.updateClient(input.id, ctx.user.id, input);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await db.deleteClient(input.id, ctx.user.id);
      return { success: true };
    })
  }),
  paymentRequests: router({
    create: protectedProcedure.input(z.object({
      invoiceId: z.number(),
      amount: z.string(),
      method: z.string(),
      notes: z.string().optional()
    })).mutation(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.invoiceId, ctx.user.id);
      if (!invoice) throw new Error("Invoice not found or access denied");
      const result = await db.createPaymentRequest({
        invoiceId: input.invoiceId,
        userId: ctx.user.id,
        amount: input.amount,
        method: input.method,
        notes: input.notes ?? null,
        status: "Pending"
      });
      await db.createAuditLog({
        userId: ctx.user.id,
        invoiceId: input.invoiceId,
        action: "payment_requested",
        changes: JSON.stringify({ amount: input.amount, method: input.method }),
        performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
      });
      return { id: result.insertId };
    }),
    listByInvoice: protectedProcedure.input(z.object({ invoiceId: z.number() })).query(async ({ ctx, input }) => {
      return await db.getPaymentRequestsByInvoiceId(input.invoiceId, ctx.user.id);
    }),
    listAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getPaymentRequestsByUserId(ctx.user.id);
    }),
    updateStatus: protectedProcedure.input(z.object({ id: z.number(), status: z.string() })).mutation(async ({ ctx, input }) => {
      await db.updatePaymentRequestStatus(input.id, ctx.user.id, input.status);
      return { success: true };
    })
  }),
  migration: router({
    /**
     * Dry-run: validate a batch without writing to the DB.
     * Returns the full MigrationResult so the UI can show a preview.
     */
    preview: protectedProcedure.input(z.object({ records: z.array(z.any()) })).mutation(async ({ input }) => {
      const { transformBatch } = await import("./migration.js");
      return transformBatch(input.records);
    }),
    /**
     * Import a batch of old-system invoices for the authenticated user.
     * Only valid records are written; invalid ones are returned as-is for review.
     * Progress is tracked per-record and returned in the response.
     */
    importBatch: protectedProcedure.input(z.object({
      records: z.array(z.any()),
      skipInvalid: z.boolean().default(true)
    })).mutation(async ({ ctx, input }) => {
      const { transformBatch } = await import("./migration.js");
      const result = transformBatch(input.records);
      const imported = [];
      const skipped = [];
      for (let i = 0; i < result.records.length; i++) {
        const rec = result.records[i];
        if (!rec.isValid) {
          skipped.push({ index: i, errors: rec.errors });
          continue;
        }
        try {
          const invoiceData = { ...rec.invoice, userId: ctx.user.id };
          const insertResult = await db.createInvoice(invoiceData);
          const invoiceId = insertResult.insertId;
          for (const row of rec.serviceRows) {
            await db.createServiceRow({ ...row, invoiceId });
          }
          await db.createAuditLog({
            userId: ctx.user.id,
            invoiceId,
            action: "created",
            changes: JSON.stringify({
              invoiceNumber: rec.invoice.invoiceNumber,
              status: rec.invoice.status,
              source: "migration"
            }),
            performedBy: ctx.user.name ?? ctx.user.email ?? String(ctx.user.id)
          });
          imported.push(invoiceId);
        } catch (err) {
          skipped.push({
            index: i,
            errors: [{ field: "db", message: String(err) }]
          });
        }
      }
      return {
        total: result.total,
        imported: imported.length,
        skipped: skipped.length,
        importedIds: imported,
        skippedDetails: skipped,
        warnings: result.records.filter((r) => r.warnings.length > 0).map((r, i) => ({ index: i, warnings: r.warnings }))
      };
    })
  }),
  billing: billingRouter
});
export {
  appRouter
};
