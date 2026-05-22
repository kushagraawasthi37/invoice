import { trpc } from "@/lib/trpc";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Zap, CreditCard, CheckCircle2, AlertTriangle, ExternalLink } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UpgradeModal } from "./UpgradeModal.jsx";
function BillingSection() {
  const { data: sub, isLoading } = trpc.billing.getSubscription.useQuery();
  const createPortal = trpc.billing.createPortal.useMutation();
  const cancelSub = trpc.billing.cancelSubscription.useMutation();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const result = await createPortal.mutateAsync();
      if (result.url) window.location.href = result.url;
    } catch {
      toast.error("Could not open billing portal. Please try again.");
    } finally {
      setPortalLoading(false);
    }
  };
  const handleCancel = async () => {
    if (!confirm("Cancel your Pro subscription? You'll keep Pro access until the end of the billing period.")) return;
    setCancelLoading(true);
    try {
      await cancelSub.mutateAsync();
      toast.success("Subscription will cancel at end of billing period.");
    } catch {
      toast.error("Failed to cancel. Please try again or contact support.");
    } finally {
      setCancelLoading(false);
    }
  };
  if (isLoading) {
    return /* @__PURE__ */ React.createElement(Card, { className: "p-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-muted-foreground" }, /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ React.createElement("span", { className: "text-sm" }, "Loading billing info\u2026")));
  }
  const isPro = sub?.plan === "pro" && ["active", "trialing"].includes(sub?.status ?? "");
  const used = sub?.invoiceCount ?? 0;
  const limit = sub?.invoiceLimit ?? 5;
  const pct = isPro ? 100 : Math.min(100, Math.round(used / limit * 100));
  const periodEnd = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" }) : null;
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-5" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(CreditCard, { className: "w-5 h-5 text-muted-foreground" }), /* @__PURE__ */ React.createElement("h2", { className: "font-semibold text-lg" }, "Subscription & Billing")), /* @__PURE__ */ React.createElement(Badge, { variant: isPro ? "default" : "secondary", className: "text-xs" }, isPro ? "Pro" : "Free")), isPro ? /* @__PURE__ */ React.createElement("div", { className: "space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm text-green-600 dark:text-green-400" }, /* @__PURE__ */ React.createElement(CheckCircle2, { className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, "Pro plan \u2014 unlimited invoices")), sub?.cancelAtPeriodEnd && periodEnd && /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400" }, /* @__PURE__ */ React.createElement(AlertTriangle, { className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, "Cancels on ", periodEnd)), !sub?.cancelAtPeriodEnd && periodEnd && /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Next billing date: ", periodEnd), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2 pt-1" }, /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      size: "sm",
      onClick: handleManageBilling,
      disabled: portalLoading,
      className: "gap-1.5"
    },
    portalLoading ? /* @__PURE__ */ React.createElement(Loader2, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ React.createElement(ExternalLink, { className: "w-3.5 h-3.5" }),
    "Manage Subscription"
  ), !sub?.cancelAtPeriodEnd && /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "ghost",
      size: "sm",
      onClick: handleCancel,
      disabled: cancelLoading,
      className: "text-muted-foreground hover:text-destructive gap-1.5"
    },
    cancelLoading ? /* @__PURE__ */ React.createElement(Loader2, { className: "w-3.5 h-3.5 animate-spin" }) : null,
    "Cancel Plan"
  ))) : /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-sm text-muted-foreground" }, "Invoices used"), /* @__PURE__ */ React.createElement("span", { className: "text-sm font-medium" }, used, " / ", limit)), /* @__PURE__ */ React.createElement(Progress, { value: pct, className: "h-2" }), used >= limit && /* @__PURE__ */ React.createElement("p", { className: "text-xs text-destructive mt-1.5 flex items-center gap-1" }, /* @__PURE__ */ React.createElement(AlertTriangle, { className: "w-3 h-3" }), "Limit reached \u2014 upgrade to create more invoices")), /* @__PURE__ */ React.createElement("div", { className: "rounded-lg bg-muted/50 p-4 space-y-2" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-medium" }, "Upgrade to Pro \u2014 $19 AUD/month"), ["Unlimited invoices", "PDF generation & email delivery", "Full audit trail", "Priority support"].map((f) => /* @__PURE__ */ React.createElement("div", { key: f, className: "flex items-center gap-2 text-sm text-muted-foreground" }, /* @__PURE__ */ React.createElement(CheckCircle2, { className: "w-3.5 h-3.5 text-green-500 flex-shrink-0" }), f))), /* @__PURE__ */ React.createElement(Button, { onClick: () => setShowUpgrade(true), className: "gap-2 w-full sm:w-auto" }, /* @__PURE__ */ React.createElement(Zap, { className: "w-4 h-4" }), "Upgrade to Pro"))), /* @__PURE__ */ React.createElement(UpgradeModal, { open: showUpgrade, onClose: () => setShowUpgrade(false) }));
}
export {
  BillingSection
};
