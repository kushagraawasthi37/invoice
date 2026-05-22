import { trpc } from "@/lib/trpc";
import React from "react";
import {
  FileDown,
  CreditCard,
  PenLine,
  Mail,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import SignatureCanvas from "@/components/SignatureCanvas";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { useState, useEffect } from "react";
import { toast } from "sonner";
function InvoiceDetail() {
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/invoice/:id");
  const invoiceId = parseInt(params?.id);
  const { data: invoice, isLoading } = trpc.invoices.getWithRows.useQuery(
    { id: invoiceId },
    { enabled: !!invoiceId }
  );
  const { data: settings } = trpc.settings.get.useQuery();
  const updateInvoice = trpc.invoices.update.useMutation();
  const generatePDF = trpc.invoices.generatePDF.useMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const updateSignatures = trpc.invoices.updateSignatures.useMutation();
  const [showSignModal, setShowSignModal] = useState(false);
  const [pendingSigs, setPendingSigs] = useState({});
  const [isSavingSigs, setIsSavingSigs] = useState(false);
  const sendEmail = trpc.invoices.sendEmail.useMutation();
  const { data: emailLogs, refetch: refetchEmailLogs } =
    trpc.invoices.getEmailLogs.useQuery(
      { invoiceId },
      { enabled: !!invoiceId }
    );
  const { data: auditLogs } = trpc.invoices.getAuditLog.useQuery(
    { invoiceId },
    { enabled: !!invoiceId }
  );
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailForm, setEmailForm] = useState({
    recipientEmail: "",
    message: "",
  });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const handleSendEmail = async e => {
    e.preventDefault();
    if (!emailForm.recipientEmail) {
      toast.error("Please enter a recipient email");
      return;
    }
    setIsSendingEmail(true);
    try {
      await sendEmail.mutateAsync({
        invoiceId,
        recipientEmail: emailForm.recipientEmail,
        message: emailForm.message || void 0,
      });
      toast.success(`Invoice sent to ${emailForm.recipientEmail}`);
      setShowEmailModal(false);
      setEmailForm({ recipientEmail: "", message: "" });
      refetchEmailLogs();
    } catch {
      toast.error("Failed to send email. Please try again.");
    } finally {
      setIsSendingEmail(false);
    }
  };
  const handleSaveSignatures = async () => {
    if (!invoiceId) return;
    setIsSavingSigs(true);
    try {
      await updateSignatures.mutateAsync({
        id: invoiceId,
        ...pendingSigs,
      });
      toast.success("Signatures saved");
      setShowSignModal(false);
      setPendingSigs({});
    } catch {
      toast.error("Failed to save signatures");
    } finally {
      setIsSavingSigs(false);
    }
  };
  const handleDownloadPDF = async () => {
    if (!invoiceId) return;
    setIsGeneratingPDF(true);
    try {
      const result = await generatePDF.mutateAsync({ id: invoiceId });
      const binary = atob(result.base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded successfully");
    } catch {
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };
  const [formData, setFormData] = useState({
    status: "Draft",
    clientName: "",
    clientAddress: "",
    clientEmail: "",
    deptNumber: "",
    fiscalAgent: "",
    legalGuardian: "",
    npiNumber: "",
    einSsn: "",
  });
  useEffect(() => {
    if (invoice) {
      setFormData({
        status: invoice.status || "Draft",
        clientName: invoice.clientName || "",
        clientAddress: invoice.clientAddress || "",
        clientEmail: invoice.clientEmail || "",
        deptNumber: invoice.deptNumber || "",
        fiscalAgent: invoice.fiscalAgent || "",
        legalGuardian: invoice.legalGuardian || "",
        npiNumber: invoice.npiNumber || "",
        einSsn: invoice.einSsn || "",
      });
    }
  }, [invoice]);
  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateInvoice.mutateAsync({
        id: invoiceId,
        invoice: formData,
        serviceRows: invoice?.serviceRows || [],
      });
      toast.success("Invoice updated successfully");
      setIsEditing(false);
    } catch (error) {
      toast.error("Failed to update invoice");
    } finally {
      setIsSubmitting(false);
    }
  };
  const getStatusBadge = status => {
    const variants = {
      Draft: "secondary",
      Sent: "outline",
      Paid: "default",
      Unpaid: "destructive",
    };
    return /* @__PURE__ */ React.createElement(
      Badge,
      { variant: variants[status] || "outline" },
      status
    );
  };
  if (isLoading) {
    return /* @__PURE__ */ React.createElement(
      "div",
      { className: "flex justify-center items-center h-96" },
      /* @__PURE__ */ React.createElement(Loader2, {
        className: "w-6 h-6 animate-spin",
      })
    );
  }
  if (!invoice) {
    return /* @__PURE__ */ React.createElement(
      "div",
      { className: "text-center py-12" },
      /* @__PURE__ */ React.createElement(
        "p",
        { className: "text-muted-foreground" },
        "Invoice not found"
      )
    );
  }
  return /* @__PURE__ */ React.createElement(
    "div",
    { className: "space-y-6" },
    /* @__PURE__ */ React.createElement(
      "div",
      { className: "flex items-center gap-4" },
      /* @__PURE__ */ React.createElement(
        Button,
        { variant: "ghost", size: "sm", onClick: () => navigate("/") },
        /* @__PURE__ */ React.createElement(ArrowLeft, {
          className: "w-4 h-4 mr-2",
        }),
        "Back"
      ),
      /* @__PURE__ */ React.createElement(
        "h1",
        { className: "text-3xl font-bold" },
        "Invoice ",
        invoice.invoiceNumber
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        { className: "ml-auto flex gap-2" },
        getStatusBadge(invoice.status || "Draft"),
        !isEditing &&
          /* @__PURE__ */ React.createElement(
            React.Fragment,
            null,
            /* @__PURE__ */ React.createElement(
              Button,
              {
                variant: "outline",
                onClick: handleDownloadPDF,
                disabled: isGeneratingPDF,
              },
              isGeneratingPDF
                ? /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin mr-2",
                  })
                : /* @__PURE__ */ React.createElement(FileDown, {
                    className: "w-4 h-4 mr-2",
                  }),
              isGeneratingPDF ? "Generating\u2026" : "Download PDF"
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              {
                variant: "outline",
                onClick: () =>
                  navigate(`/invoice/${invoiceId}/payment-request`),
              },
              /* @__PURE__ */ React.createElement(CreditCard, {
                className: "w-4 h-4 mr-2",
              }),
              "Payment Request"
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              {
                variant: "outline",
                onClick: () => {
                  setPendingSigs({
                    clientSignatureData: invoice.clientSignatureData,
                    providerSignatureData: invoice.providerSignatureData,
                  });
                  setShowSignModal(true);
                },
              },
              /* @__PURE__ */ React.createElement(PenLine, {
                className: "w-4 h-4 mr-2",
              }),
              "Sign Invoice"
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              {
                variant: "outline",
                onClick: () => {
                  setEmailForm({
                    recipientEmail: invoice.clientEmail || "",
                    message: "",
                  });
                  setShowEmailModal(true);
                },
              },
              /* @__PURE__ */ React.createElement(Mail, {
                className: "w-4 h-4 mr-2",
              }),
              "Send Invoice"
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              { onClick: () => setIsEditing(true) },
              "Edit"
            )
          )
      )
    ),
    isEditing
      ? /* @__PURE__ */ React.createElement(
          "form",
          { onSubmit: handleSubmit, className: "space-y-6" },
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "h2",
              { className: "font-semibold" },
              "Invoice Status"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              null,
              /* @__PURE__ */ React.createElement(Label, null, "Status"),
              /* @__PURE__ */ React.createElement(
                Select,
                {
                  value: formData.status,
                  onValueChange: val =>
                    setFormData({ ...formData, status: val }),
                },
                /* @__PURE__ */ React.createElement(
                  SelectTrigger,
                  null,
                  /* @__PURE__ */ React.createElement(SelectValue, null)
                ),
                /* @__PURE__ */ React.createElement(
                  SelectContent,
                  null,
                  /* @__PURE__ */ React.createElement(
                    SelectItem,
                    { value: "Draft" },
                    "Draft"
                  ),
                  /* @__PURE__ */ React.createElement(
                    SelectItem,
                    { value: "Sent" },
                    "Sent"
                  ),
                  /* @__PURE__ */ React.createElement(
                    SelectItem,
                    { value: "Paid" },
                    "Paid"
                  ),
                  /* @__PURE__ */ React.createElement(
                    SelectItem,
                    { value: "Unpaid" },
                    "Unpaid"
                  )
                )
              )
            )
          ),
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "h2",
              { className: "font-semibold" },
              "Client Details"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "grid grid-cols-2 gap-4" },
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(Label, null, "Client Name"),
                /* @__PURE__ */ React.createElement(Input, {
                  value: formData.clientName,
                  onChange: e =>
                    setFormData({ ...formData, clientName: e.target.value }),
                })
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(Label, null, "Address"),
                /* @__PURE__ */ React.createElement(Input, {
                  value: formData.clientAddress,
                  onChange: e =>
                    setFormData({ ...formData, clientAddress: e.target.value }),
                })
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(Label, null, "Email"),
                /* @__PURE__ */ React.createElement(Input, {
                  type: "email",
                  value: formData.clientEmail,
                  onChange: e =>
                    setFormData({ ...formData, clientEmail: e.target.value }),
                })
              )
            )
          ),
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "h2",
              { className: "font-semibold" },
              "NDIS Compliance Fields"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "grid grid-cols-2 gap-4" },
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  Label,
                  null,
                  "Participant NDIS Number"
                ),
                /* @__PURE__ */ React.createElement(Input, {
                  value: formData.npiNumber,
                  onChange: e =>
                    setFormData({ ...formData, npiNumber: e.target.value }),
                })
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(Label, null, "Dept Number"),
                /* @__PURE__ */ React.createElement(Input, {
                  value: formData.deptNumber,
                  onChange: e =>
                    setFormData({ ...formData, deptNumber: e.target.value }),
                })
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  Label,
                  null,
                  "Fiscal Agent"
                ),
                /* @__PURE__ */ React.createElement(Input, {
                  value: formData.fiscalAgent,
                  onChange: e =>
                    setFormData({ ...formData, fiscalAgent: e.target.value }),
                })
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  Label,
                  null,
                  "Legal Guardian"
                ),
                /* @__PURE__ */ React.createElement(Input, {
                  value: formData.legalGuardian,
                  onChange: e =>
                    setFormData({ ...formData, legalGuardian: e.target.value }),
                })
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(Label, null, "ABN / SSN"),
                /* @__PURE__ */ React.createElement(Input, {
                  value: formData.einSsn,
                  onChange: e =>
                    setFormData({ ...formData, einSsn: e.target.value }),
                })
              )
            )
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "flex gap-2" },
            /* @__PURE__ */ React.createElement(
              Button,
              { type: "submit", disabled: isSubmitting },
              isSubmitting
                ? /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin mr-2",
                  })
                : null,
              "Save Changes"
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              {
                type: "button",
                variant: "outline",
                onClick: () => setIsEditing(false),
              },
              "Cancel"
            )
          )
        )
      : /* @__PURE__ */ React.createElement(
          React.Fragment,
          null,
          settings?.logoUrl &&
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "flex items-center justify-between mb-2" },
              /* @__PURE__ */ React.createElement("img", {
                src: settings.logoUrl,
                alt: settings.bizName || "Business Logo",
                className: "h-16 w-auto max-w-[200px] object-contain",
              }),
              settings.bizName &&
                /* @__PURE__ */ React.createElement(
                  "span",
                  { className: "text-lg font-semibold text-muted-foreground" },
                  settings.bizName
                )
            ),
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "grid grid-cols-3 gap-4" },
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-sm text-muted-foreground" },
                  "Invoice Number"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "font-semibold" },
                  invoice.invoiceNumber
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-sm text-muted-foreground" },
                  "Invoice Date"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "font-semibold" },
                  invoice.invoiceDate
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-sm text-muted-foreground" },
                  "Total Amount"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "font-semibold text-lg" },
                  "$",
                  parseFloat(String(invoice.totalAmount || 0)).toFixed(2)
                )
              )
            )
          ),
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "h2",
              { className: "font-semibold" },
              "Provider Details"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "grid grid-cols-2 gap-4 text-sm" },
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Name"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.providerName
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Title"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.providerTitle
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Address"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.providerAddress
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Email"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.providerEmail
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Phone"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.providerPhone
                )
              )
            )
          ),
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "h2",
              { className: "font-semibold" },
              "Client / Participant Details"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "grid grid-cols-2 gap-4 text-sm" },
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Name"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.clientName
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Address"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.clientAddress
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Email"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.clientEmail
                )
              )
            )
          ),
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "h2",
              { className: "font-semibold" },
              "NDIS Compliance Fields"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "grid grid-cols-2 gap-4 text-sm" },
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Participant NDIS Number"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.npiNumber || "-"
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Dept Number"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.deptNumber || "-"
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Fiscal Agent"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.fiscalAgent || "-"
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "Legal Guardian"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.legalGuardian || "-"
                )
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-muted-foreground" },
                  "ABN / SSN"
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  invoice.einSsn || "-"
                )
              )
            )
          ),
          /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-6 space-y-4" },
            /* @__PURE__ */ React.createElement(
              "h2",
              { className: "font-semibold" },
              "Service Details"
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "overflow-x-auto" },
              /* @__PURE__ */ React.createElement(
                "table",
                { className: "w-full text-sm" },
                /* @__PURE__ */ React.createElement(
                  "thead",
                  { className: "border-b" },
                  /* @__PURE__ */ React.createElement(
                    "tr",
                    null,
                    /* @__PURE__ */ React.createElement(
                      "th",
                      { className: "text-left py-2" },
                      "Date"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      { className: "text-left py-2" },
                      "Start"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      { className: "text-left py-2" },
                      "End"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      { className: "text-left py-2" },
                      "Hours"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      { className: "text-left py-2" },
                      "Rate"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      { className: "text-left py-2" },
                      "Amount"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      { className: "text-left py-2" },
                      "Description"
                    )
                  )
                ),
                /* @__PURE__ */ React.createElement(
                  "tbody",
                  null,
                  invoice.serviceRows?.map((row, idx) =>
                    /* @__PURE__ */ React.createElement(
                      "tr",
                      { key: idx, className: "border-b" },
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "py-2" },
                        row.date
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "py-2" },
                        row.startTime
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "py-2" },
                        row.endTime
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "py-2" },
                        parseFloat(String(row.hours || 0)).toFixed(2)
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "py-2" },
                        "$",
                        parseFloat(String(row.rate || 0)).toFixed(2)
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "py-2" },
                        "$",
                        parseFloat(String(row.amount || 0)).toFixed(2)
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "py-2" },
                        row.description
                      )
                    )
                  )
                )
              )
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              {
                className:
                  "border-t pt-4 flex justify-end gap-4 text-sm font-semibold",
              },
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                "Total Hours: ",
                parseFloat(String(invoice.totalHours || 0)).toFixed(2)
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                null,
                "Total Amount: $",
                parseFloat(String(invoice.totalAmount || 0)).toFixed(2)
              )
            )
          ),
          (invoice.clientSignatureData || invoice.providerSignatureData) &&
            /* @__PURE__ */ React.createElement(
              Card,
              { className: "p-6 space-y-4" },
              /* @__PURE__ */ React.createElement(
                "h2",
                { className: "font-semibold" },
                "Signatures"
              ),
              /* @__PURE__ */ React.createElement(
                "div",
                { className: "grid grid-cols-1 sm:grid-cols-2 gap-6" },
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  /* @__PURE__ */ React.createElement(
                    "p",
                    { className: "text-sm text-muted-foreground mb-2" },
                    "Client / Participant"
                  ),
                  invoice.clientSignatureData
                    ? /* @__PURE__ */ React.createElement("img", {
                        src: invoice.clientSignatureData,
                        alt: "Client signature",
                        className:
                          "border rounded h-20 object-contain bg-white p-1 w-full",
                      })
                    : /* @__PURE__ */ React.createElement(
                        "div",
                        {
                          className:
                            "border rounded h-20 flex items-center justify-center text-xs text-muted-foreground",
                        },
                        "Not signed"
                      )
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  null,
                  /* @__PURE__ */ React.createElement(
                    "p",
                    { className: "text-sm text-muted-foreground mb-2" },
                    "Provider"
                  ),
                  invoice.providerSignatureData
                    ? /* @__PURE__ */ React.createElement("img", {
                        src: invoice.providerSignatureData,
                        alt: "Provider signature",
                        className:
                          "border rounded h-20 object-contain bg-white p-1 w-full",
                      })
                    : /* @__PURE__ */ React.createElement(
                        "div",
                        {
                          className:
                            "border rounded h-20 flex items-center justify-center text-xs text-muted-foreground",
                        },
                        "Not signed"
                      )
                )
              )
            )
        ),
    emailLogs &&
      emailLogs.length > 0 &&
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-6 space-y-3" },
        /* @__PURE__ */ React.createElement(
          "h2",
          { className: "font-semibold" },
          "Email History"
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "space-y-2" },
          emailLogs.map(log =>
            /* @__PURE__ */ React.createElement(
              "div",
              {
                key: log.id,
                className:
                  "flex items-center justify-between text-sm border rounded px-3 py-2",
              },
              /* @__PURE__ */ React.createElement(
                "div",
                { className: "flex items-center gap-2" },
                log.status === "Sent"
                  ? /* @__PURE__ */ React.createElement(CheckCircle2, {
                      className: "w-4 h-4 text-green-500",
                    })
                  : /* @__PURE__ */ React.createElement(XCircle, {
                      className: "w-4 h-4 text-destructive",
                    }),
                /* @__PURE__ */ React.createElement(
                  "span",
                  { className: "font-medium" },
                  log.recipientEmail
                )
              ),
              /* @__PURE__ */ React.createElement(
                "span",
                { className: "text-muted-foreground text-xs" },
                new Date(log.sentAt).toLocaleDateString("en-AU", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              )
            )
          )
        )
      ),
    auditLogs &&
      auditLogs.length > 0 &&
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-6 space-y-3" },
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "flex items-center gap-2" },
          /* @__PURE__ */ React.createElement(Clock, {
            className: "w-4 h-4 text-muted-foreground",
          }),
          /* @__PURE__ */ React.createElement(
            "h2",
            { className: "font-semibold" },
            "Audit Log"
          ),
          /* @__PURE__ */ React.createElement(
            "span",
            { className: "text-xs text-muted-foreground ml-auto" },
            "NDIS Compliance Record"
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "space-y-1.5" },
          [...auditLogs].reverse().map(log => {
            const actionLabels = {
              created: { label: "Invoice Created", color: "text-blue-600" },
              updated: { label: "Invoice Updated", color: "text-amber-600" },
              status_changed: {
                label: "Status Changed",
                color: "text-purple-600",
              },
              deleted: { label: "Invoice Deleted", color: "text-red-600" },
              signed: { label: "Signature Added", color: "text-green-600" },
              emailed: { label: "Invoice Emailed", color: "text-sky-600" },
              pdf_generated: {
                label: "PDF Generated",
                color: "text-indigo-600",
              },
              payment_requested: {
                label: "Payment Requested",
                color: "text-orange-600",
              },
            };
            const { label, color } = actionLabels[log.action] ?? {
              label: log.action,
              color: "text-muted-foreground",
            };
            let detail = "";
            try {
              const parsed = JSON.parse(log.changes ?? "{}");
              if (Array.isArray(parsed)) {
                detail = parsed
                  .map(c => `${c.field}: ${c.before} \u2192 ${c.after}`)
                  .join(", ");
              } else if (parsed.recipientEmail) {
                detail = `\u2192 ${parsed.recipientEmail} (${parsed.status})`;
              } else if (parsed.amount) {
                detail = `${parsed.amount} via ${parsed.method}`;
              } else if (parsed.fields) {
                detail = parsed.fields.join(", ");
              } else if (parsed.filename) {
                detail = parsed.filename;
              } else if (parsed.invoiceNumber) {
                detail = `#${parsed.invoiceNumber}`;
              }
            } catch {}
            return /* @__PURE__ */ React.createElement(
              "div",
              {
                key: log.id,
                className:
                  "flex items-start justify-between text-sm border rounded px-3 py-2 gap-3",
              },
              /* @__PURE__ */ React.createElement(
                "div",
                { className: "flex flex-col gap-0.5 min-w-0" },
                /* @__PURE__ */ React.createElement(
                  "span",
                  { className: `font-medium ${color}` },
                  label
                ),
                detail &&
                  /* @__PURE__ */ React.createElement(
                    "span",
                    { className: "text-muted-foreground text-xs truncate" },
                    detail
                  ),
                /* @__PURE__ */ React.createElement(
                  "span",
                  { className: "text-muted-foreground text-xs" },
                  log.performedBy
                )
              ),
              /* @__PURE__ */ React.createElement(
                "span",
                {
                  className:
                    "text-muted-foreground text-xs whitespace-nowrap pt-0.5",
                },
                new Date(log.timestamp).toLocaleDateString("en-AU", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
                " ",
                new Date(log.timestamp).toLocaleTimeString("en-AU", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              )
            );
          })
        )
      ),
    /* @__PURE__ */ React.createElement(
      Dialog,
      { open: showEmailModal, onOpenChange: setShowEmailModal },
      /* @__PURE__ */ React.createElement(
        DialogContent,
        { className: "max-w-md" },
        /* @__PURE__ */ React.createElement(
          DialogHeader,
          null,
          /* @__PURE__ */ React.createElement(
            DialogTitle,
            null,
            "Send Invoice ",
            invoice?.invoiceNumber
          )
        ),
        /* @__PURE__ */ React.createElement(
          "form",
          { onSubmit: handleSendEmail, className: "space-y-4 py-2" },
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "space-y-1.5" },
            /* @__PURE__ */ React.createElement(
              Label,
              { htmlFor: "recipientEmail" },
              "Recipient Email"
            ),
            /* @__PURE__ */ React.createElement(Input, {
              id: "recipientEmail",
              type: "email",
              placeholder: "client@example.com",
              value: emailForm.recipientEmail,
              onChange: e =>
                setEmailForm({ ...emailForm, recipientEmail: e.target.value }),
            })
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "space-y-1.5" },
            /* @__PURE__ */ React.createElement(
              Label,
              { htmlFor: "emailMessage" },
              "Custom Message (optional)"
            ),
            /* @__PURE__ */ React.createElement(Input, {
              id: "emailMessage",
              placeholder: "Please find your invoice attached\u2026",
              value: emailForm.message,
              onChange: e =>
                setEmailForm({ ...emailForm, message: e.target.value }),
            })
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "flex gap-2 justify-end pt-1" },
            /* @__PURE__ */ React.createElement(
              Button,
              {
                type: "button",
                variant: "outline",
                onClick: () => setShowEmailModal(false),
              },
              "Cancel"
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              { type: "submit", disabled: isSendingEmail },
              isSendingEmail
                ? /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin mr-2",
                  })
                : /* @__PURE__ */ React.createElement(Mail, {
                    className: "w-4 h-4 mr-2",
                  }),
              isSendingEmail ? "Sending\u2026" : "Send"
            )
          )
        )
      )
    ),
    /* @__PURE__ */ React.createElement(
      Dialog,
      { open: showSignModal, onOpenChange: setShowSignModal },
      /* @__PURE__ */ React.createElement(
        DialogContent,
        { className: "max-w-lg" },
        /* @__PURE__ */ React.createElement(
          DialogHeader,
          null,
          /* @__PURE__ */ React.createElement(
            DialogTitle,
            null,
            "Sign Invoice ",
            invoice?.invoiceNumber
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "space-y-6 py-2" },
          /* @__PURE__ */ React.createElement(SignatureCanvas, {
            label: "Client / Participant Signature",
            existingDataUrl:
              pendingSigs.clientSignatureData ?? invoice?.clientSignatureData,
            onSave: dataUrl =>
              setPendingSigs(p => ({ ...p, clientSignatureData: dataUrl })),
          }),
          /* @__PURE__ */ React.createElement(SignatureCanvas, {
            label: "Provider Signature",
            existingDataUrl:
              pendingSigs.providerSignatureData ??
              invoice?.providerSignatureData,
            onSave: dataUrl =>
              setPendingSigs(p => ({ ...p, providerSignatureData: dataUrl })),
          }),
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "flex gap-2 justify-end pt-2" },
            /* @__PURE__ */ React.createElement(
              Button,
              { variant: "outline", onClick: () => setShowSignModal(false) },
              "Cancel"
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              { onClick: handleSaveSignatures, disabled: isSavingSigs },
              isSavingSigs
                ? /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin mr-2",
                  })
                : null,
              "Save Signatures"
            )
          )
        )
      )
    )
  );
}
export { InvoiceDetail as default };
