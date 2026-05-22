import { trpc } from "@/lib/trpc";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Upload, X, ImageIcon, FileUp, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { BillingSection } from "@/components/BillingSection";
function Settings() {
  const { data: settings, isLoading, refetch } = trpc.settings.get.useQuery();
  const updateSettings = trpc.settings.update.useMutation();
  const uploadLogo = trpc.settings.uploadLogo.useMutation();
  const previewMigration = trpc.migration.preview.useMutation();
  const importBatch = trpc.migration.importBatch.useMutation();
  const importFileRef = useRef(null);
  const [migrationFile, setMigrationFile] = useState(null);
  const [migrationPreview, setMigrationPreview] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const handleMigrationFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMigrationFile(file);
    setMigrationPreview(null);
    setImportResult(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const records = Array.isArray(parsed) ? parsed : [parsed];
      const preview = await previewMigration.mutateAsync({ records });
      setMigrationPreview(preview);
    } catch {
      toast.error("Could not parse file. Please upload a valid JSON export.");
      setMigrationFile(null);
    }
  };
  const handleImport = async () => {
    if (!migrationFile || !migrationPreview) return;
    setIsImporting(true);
    try {
      const text = await migrationFile.text();
      const parsed = JSON.parse(text);
      const records = Array.isArray(parsed) ? parsed : [parsed];
      const result = await importBatch.mutateAsync({ records, skipInvalid: true });
      setImportResult({ imported: result.imported, skipped: result.skipped });
      toast.success(`Imported ${result.imported} invoice${result.imported !== 1 ? "s" : ""} successfully.`);
      setMigrationPreview(null);
      setMigrationFile(null);
      if (importFileRef.current) importFileRef.current.value = "";
    } catch {
      toast.error("Import failed. Please try again.");
    } finally {
      setIsImporting(false);
    }
  };
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    bizName: "",
    email: "",
    phone: "",
    address: "",
    defaultRate: "",
    currency: "AUD",
    invoicePrefix: "INV",
    providerLabel: "Provider",
    clientLabel: "Client",
    defaultProviderTitle: "",
    defaultClientName: "",
    defaultDescription: ""
  });
  useEffect(() => {
    if (settings) {
      setFormData({
        bizName: settings.bizName || "",
        email: settings.email || "",
        phone: settings.phone || "",
        address: settings.address || "",
        defaultRate: settings.defaultRate ? String(settings.defaultRate) : "",
        currency: settings.currency || "AUD",
        invoicePrefix: settings.invoicePrefix || "INV",
        providerLabel: settings.providerLabel || "Provider",
        clientLabel: settings.clientLabel || "Client",
        defaultProviderTitle: settings.defaultProviderTitle || "",
        defaultClientName: settings.defaultClientName || "",
        defaultDescription: settings.defaultDescription || ""
      });
      if (settings.logoUrl) {
        setLogoPreview(settings.logoUrl);
      }
    }
  }, [settings]);
  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp", "image/svg+xml"];
    if (!allowed.includes(file.type)) {
      toast.error("Please upload a PNG, JPG, GIF, WebP, or SVG file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo must be under 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setLogoPreview(ev.target?.result);
    };
    reader.readAsDataURL(file);
    setIsUploadingLogo(true);
    try {
      const base64 = await new Promise((resolve, reject) => {
        const base64Reader = new FileReader();
        base64Reader.onload = (ev) => {
          const dataUrl = ev.target?.result;
          const base642 = dataUrl.split(",")[1];
          resolve(base642);
        };
        base64Reader.onerror = () => reject(new Error("Failed to read file"));
        base64Reader.readAsDataURL(file);
      });
      const result = await uploadLogo.mutateAsync({
        fileBase64: base64,
        fileName: file.name,
        mimeType: file.type
      });
      setLogoPreview(result.logoUrl);
      toast.success("Logo uploaded successfully");
      refetch();
    } catch (err) {
      toast.error("Failed to upload logo. Please try again.");
      setLogoPreview(settings?.logoUrl || null);
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  const handleRemoveLogo = async () => {
    try {
      await updateSettings.mutateAsync({ logoUrl: null });
      setLogoPreview(null);
      toast.success("Logo removed");
      refetch();
    } catch {
      toast.error("Failed to remove logo");
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateSettings.mutateAsync({
        ...formData,
        defaultRate: formData.defaultRate || null
      });
      toast.success("Settings updated successfully");
    } catch {
      toast.error("Failed to update settings");
    } finally {
      setIsSubmitting(false);
    }
  };
  if (isLoading) {
    return /* @__PURE__ */ React.createElement("div", { className: "flex justify-center items-center h-96" }, /* @__PURE__ */ React.createElement(Loader2, { className: "w-6 h-6 animate-spin" }));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6 max-w-2xl" }, /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "text-3xl font-bold" }, "Settings"), /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, "Manage your business profile and invoice preferences")), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Business Logo"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Your logo will appear on invoices and the dashboard. PNG, JPG, SVG or WebP under 2MB."), /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-6" }, /* @__PURE__ */ React.createElement("div", { className: "w-32 h-32 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/20 shrink-0 overflow-hidden relative" }, isUploadingLogo ? /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center gap-2" }, /* @__PURE__ */ React.createElement(Loader2, { className: "w-6 h-6 animate-spin text-muted-foreground" }), /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground" }, "Uploading\u2026")) : logoPreview ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
    "img",
    {
      src: logoPreview,
      alt: "Business logo",
      className: "w-full h-full object-contain p-2"
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: handleRemoveLogo,
      className: "absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center hover:bg-destructive/80 transition-colors",
      title: "Remove logo"
    },
    /* @__PURE__ */ React.createElement(X, { className: "w-3 h-3" })
  )) : /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center gap-2 text-muted-foreground" }, /* @__PURE__ */ React.createElement(ImageIcon, { className: "w-8 h-8" }), /* @__PURE__ */ React.createElement("span", { className: "text-xs" }, "No logo"))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-3 justify-center pt-2" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      ref: fileInputRef,
      type: "file",
      accept: "image/png,image/jpeg,image/jpg,image/gif,image/webp,image/svg+xml",
      onChange: handleLogoChange,
      className: "hidden",
      id: "logo-upload"
    }
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      type: "button",
      variant: "outline",
      onClick: () => fileInputRef.current?.click(),
      disabled: isUploadingLogo,
      className: "gap-2"
    },
    /* @__PURE__ */ React.createElement(Upload, { className: "w-4 h-4" }),
    logoPreview ? "Replace Logo" : "Upload Logo"
  ), logoPreview && /* @__PURE__ */ React.createElement(
    Button,
    {
      type: "button",
      variant: "ghost",
      onClick: handleRemoveLogo,
      className: "gap-2 text-destructive hover:text-destructive"
    },
    /* @__PURE__ */ React.createElement(X, { className: "w-4 h-4" }),
    "Remove Logo"
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Business Information"), /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Business Name"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.bizName,
      onChange: (e) => setFormData({ ...formData, bizName: e.target.value }),
      placeholder: "Your business name"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Email"), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "email",
      value: formData.email,
      onChange: (e) => setFormData({ ...formData, email: e.target.value }),
      placeholder: "your@email.com"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Phone"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.phone,
      onChange: (e) => setFormData({ ...formData, phone: e.target.value }),
      placeholder: "+61 400 000 000"
    }
  ))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Address"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.address,
      onChange: (e) => setFormData({ ...formData, address: e.target.value }),
      placeholder: "Your business address"
    }
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Invoice Settings"), /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Default Rate (per hour)"), /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "number",
      step: "0.01",
      value: formData.defaultRate,
      onChange: (e) => setFormData({ ...formData, defaultRate: e.target.value }),
      placeholder: "50.00"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Currency"), /* @__PURE__ */ React.createElement(Select, { value: formData.currency, onValueChange: (val) => setFormData({ ...formData, currency: val }) }, /* @__PURE__ */ React.createElement(SelectTrigger, null, /* @__PURE__ */ React.createElement(SelectValue, null)), /* @__PURE__ */ React.createElement(SelectContent, null, /* @__PURE__ */ React.createElement(SelectItem, { value: "AUD" }, "AUD ($)"), /* @__PURE__ */ React.createElement(SelectItem, { value: "USD" }, "USD ($)"), /* @__PURE__ */ React.createElement(SelectItem, { value: "EUR" }, "EUR (\u20AC)"), /* @__PURE__ */ React.createElement(SelectItem, { value: "GBP" }, "GBP (\xA3)"))))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Invoice Prefix"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.invoicePrefix,
      onChange: (e) => setFormData({ ...formData, invoicePrefix: e.target.value }),
      placeholder: "INV"
    }
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Labels & Defaults"), /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Provider Label"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.providerLabel,
      onChange: (e) => setFormData({ ...formData, providerLabel: e.target.value }),
      placeholder: "Provider"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Client Label"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.clientLabel,
      onChange: (e) => setFormData({ ...formData, clientLabel: e.target.value }),
      placeholder: "Client"
    }
  ))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Default Provider Title"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.defaultProviderTitle,
      onChange: (e) => setFormData({ ...formData, defaultProviderTitle: e.target.value }),
      placeholder: "e.g., Support Worker"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Default Client Name"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.defaultClientName,
      onChange: (e) => setFormData({ ...formData, defaultClientName: e.target.value }),
      placeholder: "Default client name"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Label, null, "Default Service Description"), /* @__PURE__ */ React.createElement(
    Input,
    {
      value: formData.defaultDescription,
      onChange: (e) => setFormData({ ...formData, defaultDescription: e.target.value }),
      placeholder: "Default service description"
    }
  )))), /* @__PURE__ */ React.createElement(Card, { className: "p-6 space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(FileUp, { className: "w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ React.createElement("h2", { className: "font-semibold" }, "Import from Old System")), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Upload a JSON export from your previous invoicing system. All valid invoices will be imported into your account. Invalid records are skipped and reported below."), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      ref: importFileRef,
      type: "file",
      accept: ".json,application/json",
      onChange: handleMigrationFileChange,
      className: "hidden",
      id: "migration-upload"
    }
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      type: "button",
      variant: "outline",
      onClick: () => importFileRef.current?.click(),
      disabled: previewMigration.isPending
    },
    previewMigration.isPending ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin mr-2" }), "Analysing\u2026") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Upload, { className: "w-4 h-4 mr-2" }), "Choose JSON File")
  ), migrationFile && /* @__PURE__ */ React.createElement("span", { className: "text-sm text-muted-foreground truncate max-w-xs" }, migrationFile.name)), migrationPreview && /* @__PURE__ */ React.createElement("div", { className: "space-y-3 border rounded-lg p-4 bg-muted/30" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-4 text-sm" }, /* @__PURE__ */ React.createElement("span", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(Info, { className: "w-4 h-4 text-muted-foreground" }), "Total: ", /* @__PURE__ */ React.createElement("strong", null, migrationPreview.total)), /* @__PURE__ */ React.createElement("span", { className: "flex items-center gap-1.5 text-green-700 dark:text-green-400" }, /* @__PURE__ */ React.createElement(CheckCircle2, { className: "w-4 h-4" }), "Valid: ", /* @__PURE__ */ React.createElement("strong", null, migrationPreview.valid)), migrationPreview.invalid > 0 && /* @__PURE__ */ React.createElement("span", { className: "flex items-center gap-1.5 text-destructive" }, /* @__PURE__ */ React.createElement(AlertTriangle, { className: "w-4 h-4" }), "Invalid: ", /* @__PURE__ */ React.createElement("strong", null, migrationPreview.invalid))), migrationPreview.records.some((r) => r.warnings.length > 0 || r.errors.length > 0) && /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5 max-h-48 overflow-y-auto text-xs" }, migrationPreview.records.map((rec, i) => (rec.errors.length > 0 || rec.warnings.length > 0) && /* @__PURE__ */ React.createElement("div", { key: i, className: "border rounded px-3 py-2 space-y-0.5" }, /* @__PURE__ */ React.createElement("div", { className: "font-medium" }, "#", i + 1, " \u2014 ", rec.invoice.invoiceNumber || "No number", " ", !rec.isValid && /* @__PURE__ */ React.createElement("span", { className: "text-destructive" }, "(will be skipped)")), rec.errors.map((e, ei) => /* @__PURE__ */ React.createElement("div", { key: ei, className: "text-destructive flex gap-1" }, /* @__PURE__ */ React.createElement(AlertTriangle, { className: "w-3 h-3 mt-0.5 shrink-0" }), e.field, ": ", e.message)), rec.warnings.map((w, wi) => /* @__PURE__ */ React.createElement("div", { key: wi, className: "text-amber-600 dark:text-amber-400 flex gap-1" }, /* @__PURE__ */ React.createElement(Info, { className: "w-3 h-3 mt-0.5 shrink-0" }), w.field, ": ", w.message))))), migrationPreview.valid > 0 && /* @__PURE__ */ React.createElement(
    Button,
    {
      type: "button",
      onClick: handleImport,
      disabled: isImporting,
      className: "mt-1"
    },
    isImporting ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin mr-2" }), "Importing\u2026") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(FileUp, { className: "w-4 h-4 mr-2" }), "Import ", migrationPreview.valid, " Invoice", migrationPreview.valid !== 1 ? "s" : "")
  )), importResult && /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 rounded-lg px-4 py-3" }, /* @__PURE__ */ React.createElement(CheckCircle2, { className: "w-4 h-4 shrink-0" }), "Successfully imported ", /* @__PURE__ */ React.createElement("strong", null, importResult.imported), " invoice", importResult.imported !== 1 ? "s" : "", ".", importResult.skipped > 0 && /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground ml-1" }, "(", importResult.skipped, " skipped due to errors)"))), /* @__PURE__ */ React.createElement(Button, { type: "submit", disabled: isSubmitting }, isSubmitting ? /* @__PURE__ */ React.createElement(Loader2, { className: "w-4 h-4 animate-spin mr-2" }) : null, "Save Settings")), /* @__PURE__ */ React.createElement(BillingSection, null));
}
export {
  Settings as default
};
