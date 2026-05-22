import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import React from "react";
import { Zap, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { UpgradeModal } from "./UpgradeModal.jsx";
function BillingBanner() {
  const { data: sub } = trpc.billing.getSubscription.useQuery();
  const [showUpgrade, setShowUpgrade] = useState(false);
  if (!sub || sub.plan === "pro") return null;
  const used = sub.invoiceCount ?? 0;
  const limit = sub.invoiceLimit ?? 5;
  const pct = Math.min(100, Math.round(used / limit * 100));
  const isNearLimit = used >= limit - 1;
  const isAtLimit = used >= limit;
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
    "div",
    {
      className: `rounded-lg border px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3 mb-4 ${isAtLimit ? "border-destructive/50 bg-destructive/5" : isNearLimit ? "border-yellow-400/50 bg-yellow-50 dark:bg-yellow-950/20" : "border-border bg-muted/40"}`
    },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 flex-1 min-w-0" }, isAtLimit || isNearLimit ? /* @__PURE__ */ React.createElement(AlertTriangle, { className: `w-4 h-4 flex-shrink-0 ${isAtLimit ? "text-destructive" : "text-yellow-500"}` }) : /* @__PURE__ */ React.createElement(Zap, { className: "w-4 h-4 flex-shrink-0 text-muted-foreground" }), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-medium" }, isAtLimit ? "Invoice limit reached \u2014 upgrade to create more" : `${used} / ${limit} invoices used on Free plan`), /* @__PURE__ */ React.createElement("div", { className: "mt-1.5 flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Progress, { value: pct, className: "h-1.5 flex-1 max-w-[140px]" }), /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground" }, pct, "%")))),
    /* @__PURE__ */ React.createElement(Button, { size: "sm", variant: isAtLimit ? "default" : "outline", onClick: () => setShowUpgrade(true) }, /* @__PURE__ */ React.createElement(Zap, { className: "w-3.5 h-3.5 mr-1.5" }), "Upgrade to Pro")
  ), /* @__PURE__ */ React.createElement(UpgradeModal, { open: showUpgrade, onClose: () => setShowUpgrade(false) }));
}
export {
  BillingBanner
};
