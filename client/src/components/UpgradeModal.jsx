import { trpc } from "@/lib/trpc";
import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Zap, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
function UpgradeModal({ open, onClose }) {
  const createCheckout = trpc.billing.createCheckout.useMutation();
  const [loading, setLoading] = useState(false);
  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const result = await createCheckout.mutateAsync();
      if (result.url) {
        window.location.href = result.url;
      }
    } catch {
      toast.error("Failed to start checkout. Please try again.");
      setLoading(false);
    }
  };
  return /* @__PURE__ */ React.createElement(Dialog, { open, onOpenChange: (v) => {
    if (!v) onClose();
  } }, /* @__PURE__ */ React.createElement(DialogContent, { className: "sm:max-w-md" }, /* @__PURE__ */ React.createElement(DialogHeader, null, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mb-1" }, /* @__PURE__ */ React.createElement(Zap, { className: "w-5 h-5 text-yellow-500" }), /* @__PURE__ */ React.createElement(DialogTitle, null, "You've reached the free plan limit")), /* @__PURE__ */ React.createElement(DialogDescription, null, "The free plan allows up to ", /* @__PURE__ */ React.createElement("strong", null, "5 invoices"), ". Upgrade to Pro for unlimited invoices and priority support.")), /* @__PURE__ */ React.createElement("div", { className: "bg-muted rounded-lg p-4 space-y-2 my-2" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold" }, "Pro Plan \u2014 $19 AUD/month"), [
    "Unlimited invoices",
    "PDF generation",
    "Email delivery via Resend",
    "Full audit trail",
    "Priority support"
  ].map((feature) => /* @__PURE__ */ React.createElement("div", { key: feature, className: "flex items-center gap-2 text-sm text-muted-foreground" }, /* @__PURE__ */ React.createElement(CheckCircle2, { className: "w-4 h-4 text-green-500 flex-shrink-0" }), feature))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 pt-1" }, /* @__PURE__ */ React.createElement(Button, { variant: "outline", className: "flex-1", onClick: onClose, disabled: loading }, "Maybe later"), /* @__PURE__ */ React.createElement(Button, { className: "flex-1", onClick: handleUpgrade, disabled: loading }, loading ? /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin mr-2" }) : /* @__PURE__ */ React.createElement(Zap, { className: "w-4 h-4 mr-2" }), "Upgrade to Pro"))));
}
export {
  UpgradeModal
};
