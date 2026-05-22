import React from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Plus,
  Eye,
  Trash2,
  Filter,
  X,
  FileDown,
  FileCheck,
  AlertCircle,
} from "lucide-react";
import { Link } from "wouter";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { BillingBanner } from "@/components/BillingBanner";
import { getUserTemplates } from "@/lib/firestoreService";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
function getDateRange(preset) {
  const today = /* @__PURE__ */ new Date();
  const fmt = d => d.toISOString().split("T")[0];
  if (preset === "7days") {
    const start = new Date(today);
    start.setDate(today.getDate() - 7);
    return { startDate: fmt(start), endDate: fmt(today) };
  }
  if (preset === "30days") {
    const start = new Date(today);
    start.setDate(today.getDate() - 30);
    return { startDate: fmt(start), endDate: fmt(today) };
  }
  return {};
}
function Dashboard() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [datePreset, setDatePreset] = useState("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const { data: settings } = trpc.settings.get.useQuery();
  const utils = trpc.useUtils();
  const dateRange = useMemo(() => {
    if (datePreset === "custom") {
      return { startDate: customStart || void 0, endDate: customEnd || void 0 };
    }
    return getDateRange(datePreset);
  }, [datePreset, customStart, customEnd]);
  const {
    data: invoices,
    isLoading,
    refetch,
  } = trpc.invoices.listFiltered.useQuery({
    status: statusFilter === "All" ? void 0 : statusFilter,
    ...dateRange,
  });
  const { data: allInvoices } = trpc.invoices.list.useQuery();
  const deleteInvoice = trpc.invoices.delete.useMutation();
  const handleDelete = async id => {
    if (!confirm("Are you sure you want to delete this invoice?")) return;
    try {
      await deleteInvoice.mutateAsync({ id });
      toast.success("Invoice deleted");
      refetch();
    } catch {
      toast.error("Failed to delete invoice");
    }
  };
  const handleOpenGenerateModal = async invoice => {
    setSelectedInvoice(invoice);
    setIsModalOpen(true);
    setIsLoadingTemplates(true);
    try {
      const fetchedTemplates = await getUserTemplates(user?.id);
      setTemplates(fetchedTemplates);
      if (fetchedTemplates.length > 0) {
        setSelectedTemplateId(fetchedTemplates[0].id);
      }
    } catch (error) {
      console.error("Error loading templates:", error);
      toast.error("Failed to load templates");
    } finally {
      setIsLoadingTemplates(false);
    }
  };
  const handleGenerateFilledPDF = async () => {
    const template = templates.find(t => t.id === selectedTemplateId);
    if (!template || !selectedInvoice) return;
    setIsGenerating(true);
    try {
      const fullInvoice = await utils.invoices.getWithRows.fetch({
        id: selectedInvoice.id,
      });
      if (!window.PDFLib) {
        toast.error("PDF library not loaded. Please refresh the page.");
        setIsGenerating(false);
        return;
      }
      const { PDFDocument } = window.PDFLib;
      let pdfBytes;
      if (template.storageUrl) {
        const res = await fetch(template.storageUrl);
        const buf = await res.arrayBuffer();
        pdfBytes = new Uint8Array(buf);
      } else if (template.base64) {
        pdfBytes = Uint8Array.from(atob(template.base64.split(",")[1]), c =>
          c.charCodeAt(0)
        );
      } else {
        toast.error("Template has no PDF source. Please re-upload it.");
        setIsGenerating(false);
        return;
      }
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const form = pdfDoc.getForm();
      const mappings = template.fieldMappings || {};
      const serviceRows = fullInvoice.serviceRows || [];
      const uniqueDates = Array.from(new Set(serviceRows.map(row => row.date)))
        .filter(Boolean)
        .sort()
        .map(date => {
          const d = new Date(date);
          return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
        })
        .join(", ");
      Object.entries(mappings).forEach(([fieldName, mappingType]) => {
        try {
          const field = form.getField(fieldName);
          if (!field) return;
          let value = "";
          switch (mappingType) {
            case "Client Name":
              value = fullInvoice.clientName || "";
              break;
            case "Client Address":
              value = fullInvoice.clientAddress || "";
              break;
            case "Client Email":
              value = fullInvoice.clientEmail || "";
              break;
            case "Provider Name":
              value = fullInvoice.providerName || "";
              break;
            case "Provider Address":
              value = fullInvoice.providerAddress || "";
              break;
            case "Provider Email":
              value = fullInvoice.providerEmail || "";
              break;
            case "Department Number":
              value = fullInvoice.deptNumber || "";
              break;
            case "Service Code/Description":
              value = fullInvoice.providerTitle || "";
              break;
            case "Dates of Service":
              value = uniqueDates;
              break;
            case "Total Amount":
              value = `$${parseFloat(String(fullInvoice.totalAmount || 0)).toFixed(2)}`;
              break;
            case "Amount Due":
              value = `$${parseFloat(String(fullInvoice.totalAmount || 0)).toFixed(2)}`;
              break;
            case "Invoice Number":
              value = fullInvoice.invoiceNumber || "";
              break;
            case "Invoice Date":
              value = fullInvoice.invoiceDate || "";
              break;
            case "Leave Blank":
              value = "";
              break;
          }
          if (value && typeof field.setText === "function") {
            field.setText(value);
          }
        } catch (e) {
          console.warn(`Could not fill field ${fieldName}:`, e);
        }
      });
      const sigMapping = Object.entries(mappings).find(
        ([_, type]) => type === "Signature"
      );
      if (sigMapping && fullInvoice.clientSignatureData) {
        try {
          const fieldName = sigMapping[0];
          const field = form.getField(fieldName);
          const signatureImage = await pdfDoc.embedPng(
            fullInvoice.clientSignatureData
          );
          const widgets = field.acroField.getWidgets();
          if (widgets.length > 0) {
            const widget = widgets[0];
            const rect = widget.getRectangle();
            const page = pdfDoc.getPages()[0];
            page.drawImage(signatureImage, {
              x: rect.x,
              y: rect.y,
              width: rect.width,
              height: rect.height,
            });
          }
        } catch (e) {
          console.warn("Failed to embed signature:", e);
        }
      }
      form.flatten();
      const filledPdfBytes = await pdfDoc.save();
      const blob = new Blob([filledPdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `FILLED-${template.name.replace(".pdf", "")}-${fullInvoice.invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("PDF generated and downloaded successfully");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error generating filled PDF:", error);
      toast.error("Failed to generate filled PDF");
    } finally {
      setIsGenerating(false);
    }
  };
  const filteredInvoices =
    invoices?.filter(
      inv =>
        inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.clientName?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];
  const stats = {
    total: allInvoices?.length || 0,
    draft: allInvoices?.filter(i => i.status === "Draft").length || 0,
    sent: allInvoices?.filter(i => i.status === "Sent").length || 0,
    paid: allInvoices?.filter(i => i.status === "Paid").length || 0,
  };
  const hasActiveFilters =
    statusFilter !== "All" || datePreset !== "all" || searchTerm !== "";
  const clearFilters = () => {
    setStatusFilter("All");
    setDatePreset("all");
    setCustomStart("");
    setCustomEnd("");
    setSearchTerm("");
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
  return /* @__PURE__ */ React.createElement(
    "div",
    { className: "space-y-6" },
    /* @__PURE__ */ React.createElement(
      "div",
      { className: "flex justify-between items-center" },
      /* @__PURE__ */ React.createElement(
        "div",
        { className: "flex items-center gap-4" },
        settings?.logoUrl &&
          /* @__PURE__ */ React.createElement("img", {
            src: settings.logoUrl,
            alt: "Business Logo",
            className: "h-12 w-auto object-contain",
          }),
        /* @__PURE__ */ React.createElement(
          "div",
          null,
          /* @__PURE__ */ React.createElement(
            "h1",
            { className: "text-3xl font-bold" },
            "Invoices"
          ),
          /* @__PURE__ */ React.createElement(
            "p",
            { className: "text-muted-foreground" },
            "Manage your NDIS invoices"
          )
        )
      ),
      /* @__PURE__ */ React.createElement(
        Link,
        { href: "/invoice/new" },
        /* @__PURE__ */ React.createElement(
          Button,
          { className: "gap-2" },
          /* @__PURE__ */ React.createElement(Plus, { className: "w-4 h-4" }),
          "New Invoice"
        )
      )
    ),
    /* @__PURE__ */ React.createElement(BillingBanner, null),
    /* @__PURE__ */ React.createElement(
      "div",
      { className: "grid grid-cols-4 gap-4" },
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-4" },
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "text-sm text-muted-foreground" },
          "Total Invoices"
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "text-2xl font-bold" },
          stats.total
        )
      ),
      ["Draft", "Sent", "Paid"].map(s =>
        /* @__PURE__ */ React.createElement(
          Card,
          {
            key: s,
            className: `p-4 cursor-pointer transition-colors hover:bg-muted/50 ${statusFilter === s ? "ring-2 ring-primary" : ""}`,
            onClick: () => setStatusFilter(statusFilter === s ? "All" : s),
          },
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "text-sm text-muted-foreground" },
            s
          ),
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "text-2xl font-bold" },
            stats[s.toLowerCase()]
          )
        )
      )
    ),
    /* @__PURE__ */ React.createElement(
      Card,
      { className: "p-4" },
      /* @__PURE__ */ React.createElement(
        "div",
        { className: "flex flex-wrap items-end gap-3" },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className:
              "flex items-center gap-2 text-sm font-medium text-muted-foreground",
          },
          /* @__PURE__ */ React.createElement(Filter, { className: "w-4 h-4" }),
          "Filters"
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "flex-1 min-w-[180px]" },
          /* @__PURE__ */ React.createElement(Input, {
            placeholder: "Search invoice # or client...",
            value: searchTerm,
            onChange: e => setSearchTerm(e.target.value),
          })
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "min-w-[140px]" },
          /* @__PURE__ */ React.createElement(
            Select,
            { value: statusFilter, onValueChange: v => setStatusFilter(v) },
            /* @__PURE__ */ React.createElement(
              SelectTrigger,
              null,
              /* @__PURE__ */ React.createElement(SelectValue, {
                placeholder: "Status",
              })
            ),
            /* @__PURE__ */ React.createElement(
              SelectContent,
              null,
              /* @__PURE__ */ React.createElement(
                SelectItem,
                { value: "All" },
                "All Statuses"
              ),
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
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "min-w-[150px]" },
          /* @__PURE__ */ React.createElement(
            Select,
            { value: datePreset, onValueChange: v => setDatePreset(v) },
            /* @__PURE__ */ React.createElement(
              SelectTrigger,
              null,
              /* @__PURE__ */ React.createElement(SelectValue, {
                placeholder: "Date range",
              })
            ),
            /* @__PURE__ */ React.createElement(
              SelectContent,
              null,
              /* @__PURE__ */ React.createElement(
                SelectItem,
                { value: "all" },
                "All Time"
              ),
              /* @__PURE__ */ React.createElement(
                SelectItem,
                { value: "7days" },
                "Last 7 Days"
              ),
              /* @__PURE__ */ React.createElement(
                SelectItem,
                { value: "30days" },
                "Last 30 Days"
              ),
              /* @__PURE__ */ React.createElement(
                SelectItem,
                { value: "custom" },
                "Custom Range"
              )
            )
          )
        ),
        datePreset === "custom" &&
          /* @__PURE__ */ React.createElement(
            React.Fragment,
            null,
            /* @__PURE__ */ React.createElement(Input, {
              type: "date",
              value: customStart,
              onChange: e => setCustomStart(e.target.value),
              className: "w-[150px]",
            }),
            /* @__PURE__ */ React.createElement(Input, {
              type: "date",
              value: customEnd,
              onChange: e => setCustomEnd(e.target.value),
              className: "w-[150px]",
            })
          ),
        hasActiveFilters &&
          /* @__PURE__ */ React.createElement(
            Button,
            {
              variant: "ghost",
              size: "sm",
              onClick: clearFilters,
              className: "gap-1 text-muted-foreground",
            },
            /* @__PURE__ */ React.createElement(X, { className: "w-4 h-4" }),
            "Clear"
          )
      ),
      hasActiveFilters &&
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "mt-2 text-xs text-muted-foreground" },
          "Showing ",
          filteredInvoices.length,
          " result",
          filteredInvoices.length !== 1 ? "s" : "",
          statusFilter !== "All" &&
            /* @__PURE__ */ React.createElement(
              "span",
              null,
              " \xB7 Status: ",
              /* @__PURE__ */ React.createElement("strong", null, statusFilter)
            ),
          datePreset === "7days" &&
            /* @__PURE__ */ React.createElement(
              "span",
              null,
              " \xB7 Last 7 days"
            ),
          datePreset === "30days" &&
            /* @__PURE__ */ React.createElement(
              "span",
              null,
              " \xB7 Last 30 days"
            ),
          datePreset === "custom" &&
            (customStart || customEnd) &&
            /* @__PURE__ */ React.createElement(
              "span",
              null,
              " \xB7 ",
              customStart || "\u2026",
              " \u2192 ",
              customEnd || "\u2026"
            )
        )
    ),
    /* @__PURE__ */ React.createElement(
      Card,
      null,
      isLoading
        ? /* @__PURE__ */ React.createElement(
            "div",
            { className: "p-8 flex justify-center" },
            /* @__PURE__ */ React.createElement(Loader2, {
              className: "w-6 h-6 animate-spin",
            })
          )
        : filteredInvoices.length === 0
          ? /* @__PURE__ */ React.createElement(
              "div",
              { className: "p-8 text-center text-muted-foreground" },
              hasActiveFilters
                ? "No invoices match the current filters."
                : "No invoices found. Create your first invoice to get started."
            )
          : /* @__PURE__ */ React.createElement(
              "div",
              { className: "overflow-x-auto" },
              /* @__PURE__ */ React.createElement(
                "table",
                { className: "w-full" },
                /* @__PURE__ */ React.createElement(
                  "thead",
                  { className: "border-b bg-muted/50" },
                  /* @__PURE__ */ React.createElement(
                    "tr",
                    null,
                    /* @__PURE__ */ React.createElement(
                      "th",
                      {
                        className: "px-6 py-3 text-left text-sm font-semibold",
                      },
                      "Invoice #"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      {
                        className: "px-6 py-3 text-left text-sm font-semibold",
                      },
                      "Client"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      {
                        className: "px-6 py-3 text-left text-sm font-semibold",
                      },
                      "Date"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      {
                        className: "px-6 py-3 text-left text-sm font-semibold",
                      },
                      "Amount"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      {
                        className: "px-6 py-3 text-left text-sm font-semibold",
                      },
                      "Status"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "th",
                      {
                        className: "px-6 py-3 text-right text-sm font-semibold",
                      },
                      "Actions"
                    )
                  )
                ),
                /* @__PURE__ */ React.createElement(
                  "tbody",
                  null,
                  filteredInvoices.map(invoice =>
                    /* @__PURE__ */ React.createElement(
                      "tr",
                      {
                        key: invoice.id,
                        className: "border-b hover:bg-muted/50",
                      },
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "px-6 py-3 font-mono text-sm" },
                        invoice.invoiceNumber
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "px-6 py-3 text-sm" },
                        invoice.clientName || "-"
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "px-6 py-3 text-sm" },
                        invoice.invoiceDate
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "px-6 py-3 text-sm font-semibold" },
                        "$",
                        parseFloat(String(invoice.totalAmount || 0)).toFixed(2)
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        { className: "px-6 py-3" },
                        getStatusBadge(invoice.status || "Draft")
                      ),
                      /* @__PURE__ */ React.createElement(
                        "td",
                        {
                          className:
                            "px-6 py-3 text-right flex justify-end gap-2",
                        },
                        /* @__PURE__ */ React.createElement(
                          Button,
                          {
                            variant: "outline",
                            size: "sm",
                            className:
                              "gap-1 text-primary border-primary hover:bg-primary/10",
                            onClick: () => handleOpenGenerateModal(invoice),
                          },
                          /* @__PURE__ */ React.createElement(FileDown, {
                            className: "w-4 h-4",
                          }),
                          "Generate PDF"
                        ),
                        /* @__PURE__ */ React.createElement(
                          Link,
                          { href: `/invoice/${invoice.id}` },
                          /* @__PURE__ */ React.createElement(
                            Button,
                            {
                              variant: "ghost",
                              size: "sm",
                              className: "gap-1",
                            },
                            /* @__PURE__ */ React.createElement(Eye, {
                              className: "w-4 h-4",
                            }),
                            "View"
                          )
                        ),
                        /* @__PURE__ */ React.createElement(
                          Button,
                          {
                            variant: "ghost",
                            size: "sm",
                            className:
                              "gap-1 text-destructive hover:text-destructive",
                            onClick: () => handleDelete(invoice.id),
                          },
                          /* @__PURE__ */ React.createElement(Trash2, {
                            className: "w-4 h-4",
                          }),
                          "Delete"
                        )
                      )
                    )
                  )
                )
              )
            )
    ),
    /* @__PURE__ */ React.createElement(
      Dialog,
      { open: isModalOpen, onOpenChange: setIsModalOpen },
      /* @__PURE__ */ React.createElement(
        DialogContent,
        { className: "sm:max-w-[425px]" },
        /* @__PURE__ */ React.createElement(
          DialogHeader,
          null,
          /* @__PURE__ */ React.createElement(
            DialogTitle,
            null,
            "Select PDF Template"
          ),
          /* @__PURE__ */ React.createElement(
            DialogDescription,
            null,
            "Choose a template to fill with invoice data for ",
            /* @__PURE__ */ React.createElement(
              "strong",
              null,
              selectedInvoice?.invoiceNumber
            ),
            "."
          )
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "grid gap-4 py-4" },
          isLoadingTemplates
            ? /* @__PURE__ */ React.createElement(
                "div",
                { className: "flex items-center justify-center py-8" },
                /* @__PURE__ */ React.createElement(Loader2, {
                  className: "w-6 h-6 animate-spin text-primary",
                })
              )
            : templates.length === 0
              ? /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "text-center py-6 text-muted-foreground" },
                  /* @__PURE__ */ React.createElement(
                    "p",
                    null,
                    "No templates found."
                  ),
                  /* @__PURE__ */ React.createElement(
                    Link,
                    {
                      href: "/templates",
                      onClick: () => setIsModalOpen(false),
                    },
                    /* @__PURE__ */ React.createElement(
                      Button,
                      { variant: "link", className: "mt-2" },
                      "Upload your first template"
                    )
                  )
                )
              : /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "space-y-4" },
                  /* @__PURE__ */ React.createElement(
                    Select,
                    {
                      value: selectedTemplateId,
                      onValueChange: setSelectedTemplateId,
                    },
                    /* @__PURE__ */ React.createElement(
                      SelectTrigger,
                      null,
                      /* @__PURE__ */ React.createElement(SelectValue, {
                        placeholder: "Select a template",
                      })
                    ),
                    /* @__PURE__ */ React.createElement(
                      SelectContent,
                      null,
                      templates.map(t =>
                        /* @__PURE__ */ React.createElement(
                          SelectItem,
                          { key: t.id, value: t.id },
                          t.name,
                          " (",
                          t.detectedFields?.length || 0,
                          " fields)"
                        )
                      )
                    )
                  ),
                  selectedTemplateId &&
                    /* @__PURE__ */ React.createElement(
                      "div",
                      { className: "text-xs bg-muted p-3 rounded-md" },
                      /* @__PURE__ */ React.createElement(
                        "p",
                        { className: "font-medium mb-1" },
                        "Mapping Status:"
                      ),
                      templates.find(t => t.id === selectedTemplateId)
                        ?.fieldMappings &&
                        Object.keys(
                          templates.find(t => t.id === selectedTemplateId)
                            .fieldMappings
                        ).length > 0
                        ? /* @__PURE__ */ React.createElement(
                            "div",
                            {
                              className:
                                "flex items-center gap-1.5 text-green-600",
                            },
                            /* @__PURE__ */ React.createElement(FileCheck, {
                              className: "w-3.5 h-3.5",
                            }),
                            /* @__PURE__ */ React.createElement(
                              "span",
                              null,
                              "Ready to fill ",
                              Object.keys(
                                templates.find(t => t.id === selectedTemplateId)
                                  .fieldMappings
                              ).length,
                              " mapped fields"
                            )
                          )
                        : /* @__PURE__ */ React.createElement(
                            "div",
                            {
                              className:
                                "flex items-center gap-1.5 text-amber-600",
                            },
                            /* @__PURE__ */ React.createElement(AlertCircle, {
                              className: "w-3.5 h-3.5",
                            }),
                            /* @__PURE__ */ React.createElement(
                              "span",
                              null,
                              "No fields mapped yet. Go to Templates to map fields."
                            )
                          )
                    )
                )
        ),
        /* @__PURE__ */ React.createElement(
          DialogFooter,
          null,
          /* @__PURE__ */ React.createElement(
            Button,
            { variant: "outline", onClick: () => setIsModalOpen(false) },
            "Cancel"
          ),
          /* @__PURE__ */ React.createElement(
            Button,
            {
              onClick: handleGenerateFilledPDF,
              disabled: !selectedTemplateId || isGenerating,
              className: "gap-2",
            },
            isGenerating
              ? /* @__PURE__ */ React.createElement(
                  React.Fragment,
                  null,
                  /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin",
                  }),
                  "Generating..."
                )
              : "Confirm & Generate"
          )
        )
      )
    )
  );
}
export { Dashboard as default };
