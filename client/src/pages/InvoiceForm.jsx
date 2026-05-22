import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { UpgradeModal } from "@/components/UpgradeModal";
function InvoiceForm() {
  const [, navigate] = useLocation();
  const { data: settings } = trpc.settings.get.useQuery();
  const createInvoice = trpc.invoices.create.useMutation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [formData, setFormData] = useState({
    invoiceNumber: "",
    invoiceDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    month: (/* @__PURE__ */ new Date()).toISOString().slice(0, 7),
    status: "Draft",
    providerName: settings?.bizName || "",
    providerTitle: "",
    providerAddress: settings?.address || "",
    providerEmail: settings?.email || "",
    providerPhone: settings?.phone || "",
    clientName: "",
    clientAddress: "",
    clientEmail: "",
    deptNumber: "",
    fiscalAgent: "",
    legalGuardian: "",
    npiNumber: "",
    einSsn: "",
    currency: settings?.currency || "AUD"
  });
  const [serviceRows, setServiceRows] = useState([
    { date: "", startTime: "", endTime: "", description: "", hours: "0.00", rate: "", amount: "0.00" }
  ]);
  const calculateHours = (startTime, endTime) => {
    if (!startTime || !endTime) return "0.00";
    const [startH, startM] = startTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);
    const startMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;
    const diffMins = Math.max(0, endMins - startMins);
    const roundedMins = Math.round(diffMins / 15) * 15;
    return (roundedMins / 60).toFixed(2);
  };
  const handleServiceRowChange = (index, field, value) => {
    const newRows = [...serviceRows];
    newRows[index][field] = value;
    if (field === "startTime" || field === "endTime") {
      newRows[index].hours = calculateHours(newRows[index].startTime, newRows[index].endTime);
    }
    if (field === "hours" || field === "rate") {
      const hours = parseFloat(newRows[index].hours) || 0;
      const rate = parseFloat(newRows[index].rate) || 0;
      newRows[index].amount = (hours * rate).toFixed(2);
    }
    setServiceRows(newRows);
  };
  const addServiceRow = () => {
    setServiceRows([
      ...serviceRows,
      { date: "", startTime: "", endTime: "", description: "", hours: "0.00", rate: "", amount: "0.00" }
    ]);
  };
  const removeServiceRow = (index) => {
    setServiceRows(serviceRows.filter((_, i) => i !== index));
  };
  const totalHours = serviceRows.reduce((sum, row) => sum + (parseFloat(row.hours) || 0), 0);
  const totalAmount = serviceRows.reduce((sum, row) => sum + (parseFloat(row.amount) || 0), 0);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const invoiceData = {
        ...formData,
        totalHours: totalHours.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        rateDisplay: settings?.defaultRate ? `$${settings.defaultRate}/hr` : "TBD"
      };
      const result = await createInvoice.mutateAsync({
        invoice: invoiceData,
        serviceRows: serviceRows.map((row) => ({
          date: row.date,
          startTime: row.startTime,
          endTime: row.endTime,
          description: row.description,
          hours: parseFloat(row.hours),
          rate: parseFloat(row.rate),
          amount: parseFloat(row.amount)
        }))
      });
      toast.success("Invoice created successfully");
      navigate(`/invoice/${result.id}`);
    } catch (error) {
      let message = "Failed to create invoice";
      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === "object" && error !== null && "message" in error) {
        message = String(error.message);
      }
      if (message.toLowerCase().includes("free plan limit") || message.toLowerCase().includes("upgrade")) {
        setShowUpgrade(true);
      } else {
        toast.error(message || "Failed to create invoice");
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center" }, /* @__PURE__ */ React.createElement("h1", { className: "text-3xl font-bold" }, "New Invoice"), /* @__PURE__ */ React.createElement(Button, { type: "submit", disabled: isSubmitting }, isSubmitting ? /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin mr-2" }) : null, "Create Invoice")), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Invoice Details"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Invoice Number"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.invoiceNumber,
      onChange: (e) => setFormData({ ...formData, invoiceNumber: e.target.value }),
      placeholder: "INV-001"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Invoice Date"), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "date",
      value: formData.invoiceDate,
      onChange: (e) => setFormData({ ...formData, invoiceDate: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Month"), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "month",
      value: formData.month,
      onChange: (e) => setFormData({ ...formData, month: e.target.value })
    }
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Provider Details"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Provider Name"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.providerName,
      onChange: (e) => setFormData({ ...formData, providerName: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Title"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.providerTitle,
      onChange: (e) => setFormData({ ...formData, providerTitle: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Address"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.providerAddress,
      onChange: (e) => setFormData({ ...formData, providerAddress: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Email"), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "email",
      value: formData.providerEmail,
      onChange: (e) => setFormData({ ...formData, providerEmail: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Phone"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.providerPhone,
      onChange: (e) => setFormData({ ...formData, providerPhone: e.target.value })
    }
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Client / Participant Details"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Client Name"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.clientName,
      onChange: (e) => setFormData({ ...formData, clientName: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Address"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.clientAddress,
      onChange: (e) => setFormData({ ...formData, clientAddress: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Email"), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "email",
      value: formData.clientEmail,
      onChange: (e) => setFormData({ ...formData, clientEmail: e.target.value })
    }
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "NDIS Compliance Fields"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Participant NDIS Number"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.npiNumber,
      onChange: (e) => setFormData({ ...formData, npiNumber: e.target.value }),
      placeholder: "e.g., 123456789"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Dept Number"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.deptNumber,
      onChange: (e) => setFormData({ ...formData, deptNumber: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Fiscal Agent"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.fiscalAgent,
      onChange: (e) => setFormData({ ...formData, fiscalAgent: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Legal Guardian"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.legalGuardian,
      onChange: (e) => setFormData({ ...formData, legalGuardian: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "ABN / SSN"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.einSsn,
      onChange: (e) => setFormData({ ...formData, einSsn: e.target.value })
    }
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Service Rows"), /* @__PURE__ */ React.createElement(Button, { type: "button", variant: "outline", size: "sm", onClick: addServiceRow, className: "gap-1" }, /* @__PURE__ */ React.createElement(Plus, { className: "w-4 h-4" }), "Add Row")), /* @__PURE__ */ React.createElement("div", { className: "space-y-3" }, serviceRows.map((row, idx) => /* @__PURE__ */ React.createElement("div", { key: idx, className: "grid grid-cols-8 gap-2 items-end" }, /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "date",
      value: row.date,
      onChange: (e) => handleServiceRowChange(idx, "date", e.target.value),
      placeholder: "Date"
    }
  ), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "time",
      value: row.startTime,
      onChange: (e) => handleServiceRowChange(idx, "startTime", e.target.value),
      placeholder: "Start"
    }
  ), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "time",
      value: row.endTime,
      onChange: (e) => handleServiceRowChange(idx, "endTime", e.target.value),
      placeholder: "End"
    }
  ), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: row.hours,
      readOnly: true,
      placeholder: "Hours",
      className: "bg-muted"
    }
  ), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "number",
      step: "0.01",
      value: row.rate,
      onChange: (e) => handleServiceRowChange(idx, "rate", e.target.value),
      placeholder: "Rate"
    }
  ), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: row.amount,
      readOnly: true,
      placeholder: "Amount",
      className: "bg-muted"
    }
  ), /* @__PURE__ */ React.createElement(
    Textarea,
    {
      value: row.description,
      onChange: (e) => handleServiceRowChange(idx, "description", e.target.value),
      placeholder: "Description",
      className: "col-span-2 min-h-10"
    }
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      type: "button",
      variant: "ghost",
      size: "sm",
      onClick: () => removeServiceRow(idx),
      className: "text-destructive"
    },
    /* @__PURE__ */ React.createElement(Trash2, { className: "w-4 h-4" })
  )))), /* @__PURE__ */ React.createElement("div", { className: "border-t pt-4 flex justify-end gap-4 text-sm" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground" }, "Total Hours: "), /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, totalHours.toFixed(2))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground" }, "Total Amount: "), /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, "$", totalAmount.toFixed(2))))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(Button, { type: "submit", disabled: isSubmitting }, isSubmitting ? /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin mr-2" }) : null, "Create Invoice"))), /* @__PURE__ */ React.createElement(UpgradeModal, { open: showUpgrade, onClose: () => setShowUpgrade(false) }));
}
export {
  InvoiceForm as default
};
