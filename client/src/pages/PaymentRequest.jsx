import { trpc } from "@/lib/trpc";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft, Send, CheckCircle2, Clock, XCircle, DollarSign } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
const PAYMENT_METHODS = [
  { value: "BankTransfer", label: "Bank Transfer (EFT)" },
  { value: "NDIS", label: "NDIS Portal / Plan Manager" },
  { value: "Cheque", label: "Cheque" },
  { value: "Cash", label: "Cash" },
  { value: "Other", label: "Other" }
];
const STATUS_OPTIONS = ["Pending", "Sent", "Received", "Declined"];
function statusBadge(status) {
  const map = {
    Pending: { variant: "secondary", icon: /* @__PURE__ */ React.createElement(Clock, { className: "w-3 h-3 mr-1" }) },
    Sent: { variant: "outline", icon: /* @__PURE__ */ React.createElement(Send, { className: "w-3 h-3 mr-1" }) },
    Received: { variant: "default", icon: /* @__PURE__ */ React.createElement(CheckCircle2, { className: "w-3 h-3 mr-1" }) },
    Declined: { variant: "destructive", icon: /* @__PURE__ */ React.createElement(XCircle, { className: "w-3 h-3 mr-1" }) }
  };
  const cfg = map[status] ?? map.Pending;
  return /* @__PURE__ */ React.createElement(Badge, { variant: cfg.variant, className: "flex items-center w-fit" }, cfg.icon, status);
}
function PaymentRequest() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/invoice/:id/payment-request");
  const invoiceId = parseInt(params?.id);
  const { data: invoice, isLoading: invoiceLoading } = trpc.invoices.getWithRows.useQuery(
    { id: invoiceId },
    { enabled: !!invoiceId }
  );
  const { data: requests, refetch: refetchRequests, isLoading: requestsLoading } = trpc.paymentRequests.listByInvoice.useQuery({ invoiceId }, { enabled: !!invoiceId });
  const createRequest = trpc.paymentRequests.create.useMutation();
  const updateStatus = trpc.paymentRequests.updateStatus.useMutation();
  const [form, setForm] = useState({
    amount: "",
    method: "BankTransfer",
    notes: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const prefillAmount = () => {
    if (invoice?.totalAmount && !form.amount) {
      setForm((f) => ({ ...f, amount: parseFloat(String(invoice.totalAmount)).toFixed(2) }));
    }
  };
  if (invoiceLoading) {
    return /* @__PURE__ */ React.createElement("div", { className: "flex justify-center items-center h-96" }, /* @__PURE__ */ React.createElement(Loader2, { className: "w-6 h-6 animate-spin" }));
  }
  if (!invoice) {
    return /* @__PURE__ */ React.createElement("div", { className: "text-center py-12" }, /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, "Invoice not found"), /* @__PURE__ */ React.createElement(Button, { variant: "outline", className: "mt-4", onClick: () => navigate("/") }, "Back to Dashboard"));
  }
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || isNaN(parseFloat(form.amount))) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (!form.method) {
      toast.error("Please select a payment method");
      return;
    }
    setIsSubmitting(true);
    try {
      await createRequest.mutateAsync({
        invoiceId,
        amount: parseFloat(form.amount).toFixed(2),
        method: form.method,
        notes: form.notes || void 0
      });
      toast.success("Payment request created successfully");
      setForm({ amount: "", method: "BankTransfer", notes: "" });
      refetchRequests();
    } catch {
      toast.error("Failed to create payment request");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleStatusChange = async (requestId, newStatus) => {
    try {
      await updateStatus.mutateAsync({ id: requestId, status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      refetchRequests();
    } catch {
      toast.error("Failed to update status");
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-4" }, /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "sm", onClick: () => navigate(`/invoice/${invoiceId}`) }, /* @__PURE__ */ React.createElement(ArrowLeft, { className: "w-4 h-4 mr-2" }), "Back to Invoice"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "text-3xl font-bold" }, "Payment Request"), /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground text-sm" }, "Invoice ", invoice.invoiceNumber))), /* @__PURE__ */ React.createElement(Card, { className: "p-5 bg-muted/40" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "text-muted-foreground mb-1" }, "Invoice #"), /* @__PURE__ */ React.createElement("div", { className: "font-semibold" }, invoice.invoiceNumber)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "text-muted-foreground mb-1" }, "Client"), /* @__PURE__ */ React.createElement("div", { className: "font-semibold" }, invoice.clientName || "\u2014")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "text-muted-foreground mb-1" }, "Invoice Date"), /* @__PURE__ */ React.createElement("div", { className: "font-semibold" }, invoice.invoiceDate)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "text-muted-foreground mb-1" }, "Total Amount"), /* @__PURE__ */ React.createElement("div", { className: "font-bold text-lg text-primary" }, "$", parseFloat(String(invoice.totalAmount || 0)).toFixed(2))))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6" }, /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-5" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(DollarSign, { className: "w-5 h-5 text-primary" }), /* @__PURE__ */ React.createElement("h2", { className: "font-semibold text-lg" }, "New Payment Request")), /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "amount" }, "Amount ($)"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(
    Input,
    {
      id: "amount",
      type: "number",
      step: "0.01",
      min: "0",
      placeholder: "0.00",
      value: form.amount,
      onChange: (e) => setForm({ ...form, amount: e.target.value })
    }
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      type: "button",
      variant: "outline",
      size: "sm",
      className: "whitespace-nowrap",
      onClick: prefillAmount
    },
    "Use Total"
  ))), /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "method" }, "Payment Method"), /* @__PURE__ */ React.createElement(Select, { value: form.method, onValueChange: (val) => setForm({ ...form, method: val }) }, /* @__PURE__ */ React.createElement(SelectTrigger, { id: "method" }, /* @__PURE__ */ React.createElement(SelectValue, { placeholder: "Select method" })), /* @__PURE__ */ React.createElement(SelectContent, null, PAYMENT_METHODS.map((m) => /* @__PURE__ */ React.createElement(SelectItem, { key: m.value, value: m.value }, m.label))))), /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "notes" }, "Notes (optional)"), /* @__PURE__ */ React.createElement(
    Input,
    {
      id: "notes",
      placeholder: "e.g. Please reference invoice number in transfer description",
      value: form.notes,
      onChange: (e) => setForm({ ...form, notes: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement(Button, { type: "submit", className: "w-full", disabled: isSubmitting }, isSubmitting ? /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin mr-2" }) : /* @__PURE__ */ React.createElement(Send, { className: "w-4 h-4 mr-2" }), isSubmitting ? "Creating\u2026" : "Create Payment Request"))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold text-lg" }, "Payment Request History"), requestsLoading ? /* @__PURE__ */ React.createElement("div", { className: "flex justify-center py-8" }, /* @__PURE__ */ React.createElement(Loader2, { className: "w-5 h-5 animate-spin" })) : !requests || requests.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-10 text-muted-foreground text-sm" }, /* @__PURE__ */ React.createElement(DollarSign, { className: "w-8 h-8 mx-auto mb-2 opacity-30" }), "No payment requests yet") : /* @__PURE__ */ React.createElement("div", { className: "space-y-3" }, requests.map((req) => /* @__PURE__ */ React.createElement(
    "div",
    {
      key: req.id,
      className: "border rounded-lg p-4 space-y-3 bg-muted/20"
    },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-2" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-lg" }, "$", parseFloat(String(req.amount)).toFixed(2)), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-muted-foreground" }, PAYMENT_METHODS.find((m) => m.value === req.method)?.label ?? req.method)), statusBadge(req.status)),
    req.notes && /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground border-l-2 pl-3" }, req.notes),
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs text-muted-foreground" }, new Date(req.createdAt).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric"
    })), /* @__PURE__ */ React.createElement(
      Select,
      {
        value: req.status,
        onValueChange: (val) => handleStatusChange(req.id, val)
      },
      /* @__PURE__ */ React.createElement(SelectTrigger, { className: "h-7 text-xs w-32" }, /* @__PURE__ */ React.createElement(SelectValue, null)),
      /* @__PURE__ */ React.createElement(SelectContent, null, STATUS_OPTIONS.map((s) => /* @__PURE__ */ React.createElement(SelectItem, { key: s, value: s, className: "text-xs" }, s)))
    ))
  ))))));
}
export {
  PaymentRequest as default
};
