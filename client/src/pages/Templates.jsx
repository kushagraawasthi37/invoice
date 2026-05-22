import React from "react";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Upload,
  Trash2,
  Download,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Settings2,
  ChevronLeft,
  Save,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  uploadTemplateToFirestore,
  getUserTemplates,
  deleteTemplateFromFirestore,
  migrateLocalStorageToFirestore,
  updateTemplateMappings,
} from "@/lib/firestoreService";
const MAPPING_OPTIONS = [
  "Leave Blank",
  "Client Name",
  "Client Address",
  "Client Email",
  "Department Number",
  "Fiscal Agent",
  "Provider Name",
  "Provider Title",
  "Provider Address",
  "Provider Email",
  "Service Code/Description",
  "Dates of Service",
  "Amount Due",
  "Total Amount",
  "Invoice Number",
  "Invoice Date",
  "Signature",
];
function autoDetectMapping(fieldName) {
  const lowerField = fieldName.toLowerCase();
  if (lowerField.includes("employer") || lowerField.includes("client")) {
    return "Client Name";
  }
  if (lowerField.includes("vendor") || lowerField.includes("business")) {
    return "Provider Name";
  }
  if (lowerField.includes("email")) {
    if (lowerField.includes("employer") || lowerField.includes("client")) {
      return "Client Email";
    }
    if (
      lowerField.includes("vendor") ||
      lowerField.includes("business") ||
      lowerField.includes("provider")
    ) {
      return "Provider Email";
    }
    return "Client Email";
  }
  if (lowerField.includes("address")) {
    if (lowerField.includes("employer") || lowerField.includes("client")) {
      return "Client Address";
    }
    if (
      lowerField.includes("vendor") ||
      lowerField.includes("business") ||
      lowerField.includes("provider")
    ) {
      return "Provider Address";
    }
    return "Client Address";
  }
  if (lowerField.includes("date")) {
    return "Dates of Service";
  }
  if (lowerField.includes("amount")) {
    if (lowerField.includes("total")) {
      return "Total Amount";
    }
    if (lowerField.includes("due")) {
      return "Amount Due";
    }
    return "Amount Due";
  }
  if (lowerField.includes("total")) {
    return "Total Amount";
  }
  if (lowerField.includes("dept") || lowerField.includes("department")) {
    return "Department Number";
  }
  if (lowerField.includes("signature") || lowerField.includes("sign")) {
    return "Signature";
  }
  if (lowerField.includes("invoice") && lowerField.includes("number")) {
    return "Invoice Number";
  }
  if (lowerField.includes("invoice") && lowerField.includes("date")) {
    return "Invoice Date";
  }
  if (lowerField.includes("provider")) {
    return "Provider Name";
  }
  if (lowerField.includes("title") || lowerField.includes("position")) {
    return "Provider Title";
  }
  return "Leave Blank";
}
function Templates() {
  const [templates, setTemplates] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isMigrating, setIsMigrating] = useState(false);
  const [isSavingMappings, setIsSavingMappings] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [mappings, setMappings] = useState({});
  const [autoMatchApplied, setAutoMatchApplied] = useState(false);
  const fileInputRef = useRef(null);
  const { user, isAuthenticated } = useAuth();
  useEffect(() => {
    if (isAuthenticated && user) {
      loadTemplates();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, user]);
  const loadTemplates = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const fetchedTemplates = await getUserTemplates(user.id);
      setTemplates(fetchedTemplates);
    } catch (error) {
      console.error("Error loading templates:", error);
      toast.error("Failed to load templates");
    } finally {
      setIsLoading(false);
    }
  };
  const handleMigrateFromLocalStorage = async () => {
    if (!user?.id) {
      toast.error("Not authenticated");
      return;
    }
    setIsMigrating(true);
    try {
      const count = await migrateLocalStorageToFirestore(user.id);
      if (count > 0) {
        toast.success(`Migrated ${count} template(s) to Firestore`);
        await loadTemplates();
      } else {
        toast.info("No templates found in local storage");
      }
    } catch (error) {
      console.error("Error migrating templates:", error);
      toast.error("Failed to migrate templates");
    } finally {
      setIsMigrating(false);
    }
  };
  const detectPDFFields = async bytes => {
    try {
      let attempts = 0;
      while (!window.PDFLib && attempts < 50) {
        await new Promise(r => setTimeout(r, 100));
        attempts++;
      }
      if (!window.PDFLib) throw new Error("pdf-lib not loaded");
      const { PDFDocument } = window.PDFLib;
      const pdfDoc = await PDFDocument.load(bytes);
      const form = pdfDoc.getForm();
      const fields = form.getFields().map(f => f.getName());
      return { fields, hasFields: fields.length > 0 };
    } catch (error) {
      console.error("Error detecting PDF fields:", error);
      return { fields: [], hasFields: false };
    }
  };
  const handleFileSelect = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      return;
    }
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("File size must be less than 10MB");
      return;
    }
    setIsUploading(true);
    setUploadProgress(0);
    try {
      // Read as ArrayBuffer — no base64 conversion needed.
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const { fields, hasFields } = await detectPDFFields(bytes);
      const newTemplate = await uploadTemplateToFirestore(
        file.name,
        bytes,
        file.size,
        fields,
        user?.id,
        pct => setUploadProgress(pct)
      );
      setTemplates([{ ...newTemplate, fields, hasFields }, ...templates]);
      if (hasFields) {
        toast.success(
          `Template "${file.name}" uploaded with ${fields.length} fillable field(s)`
        );
      } else {
        toast.warning(`Template "${file.name}" uploaded but has no fillable fields`);
      }
    } catch (error) {
      console.error("Error uploading template:", error);
      toast.error("Failed to upload template");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  const handleDelete = async (id, name) => {
    if (!confirm("Are you sure you want to delete this template?")) return;
    const template = templates.find(t => t.id === id);
    try {
      await deleteTemplateFromFirestore(id, template?.storagePath);
      setTemplates(templates.filter(t => t.id !== id));
      toast.success("Template deleted");
    } catch (error) {
      console.error("Error deleting template:", error);
      toast.error("Failed to delete template");
    }
  };
  const handleDownload = async template => {
    try {
      if (template.storageUrl) {
        const res = await fetch(template.storageUrl);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = template.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else if (template.base64) {
        const byteCharacters = atob(template.base64.split(",")[1]);
        const byteArray = new Uint8Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteArray[i] = byteCharacters.charCodeAt(i);
        }
        const blob = new Blob([byteArray], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = template.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        toast.error("No download source available for this template");
        return;
      }
      toast.success("Template downloaded");
    } catch (error) {
      toast.error("Failed to download template");
      console.error(error);
    }
  };
  const handleOpenMapping = template => {
    setSelectedTemplate(template);
    const existingMappings = template.fieldMappings || {};
    setMappings(existingMappings);
    setAutoMatchApplied(false);
  };
  const handleAutoMatch = () => {
    if (!selectedTemplate?.detectedFields) return;
    const autoMappings = {};
    selectedTemplate.detectedFields.forEach(field => {
      if (!mappings[field] || mappings[field] === "Leave Blank") {
        autoMappings[field] = autoDetectMapping(field);
      } else {
        autoMappings[field] = mappings[field];
      }
    });
    setMappings(autoMappings);
    setAutoMatchApplied(true);
    toast.success("Auto-matching applied! Review and adjust as needed.");
  };
  const handleMappingChange = (fieldName, value) => {
    setMappings(prev => ({
      ...prev,
      [fieldName]: value,
    }));
  };
  const handleSaveMappings = async () => {
    if (!selectedTemplate) return;
    setIsSavingMappings(true);
    try {
      await updateTemplateMappings(selectedTemplate.id, mappings);
      setTemplates(
        templates.map(t =>
          t.id === selectedTemplate.id ? { ...t, fieldMappings: mappings } : t
        )
      );
      toast.success("Field mappings saved successfully to Firebase");
      setSelectedTemplate(null);
    } catch (error) {
      console.error("Error saving mappings:", error);
      toast.error("Failed to save field mappings");
    } finally {
      setIsSavingMappings(false);
    }
  };
  const formatFileSize = bytes => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };
  if (!isAuthenticated) {
    return /* @__PURE__ */ React.createElement(
      "div",
      { className: "space-y-6" },
      /* @__PURE__ */ React.createElement(
        "div",
        null,
        /* @__PURE__ */ React.createElement(
          "h1",
          { className: "text-3xl font-bold" },
          "Templates"
        ),
        /* @__PURE__ */ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          "Manage your invoice templates"
        )
      ),
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-8 text-center" },
        /* @__PURE__ */ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          "Please log in to access your templates"
        )
      )
    );
  }
  if (selectedTemplate) {
    return /* @__PURE__ */ React.createElement(
      "div",
      { className: "space-y-6" },
      /* @__PURE__ */ React.createElement(
        "div",
        { className: "flex items-center gap-4" },
        /* @__PURE__ */ React.createElement(
          Button,
          {
            variant: "ghost",
            size: "icon",
            onClick: () => setSelectedTemplate(null),
          },
          /* @__PURE__ */ React.createElement(ChevronLeft, {
            className: "w-5 h-5",
          })
        ),
        /* @__PURE__ */ React.createElement(
          "div",
          null,
          /* @__PURE__ */ React.createElement(
            "h1",
            { className: "text-3xl font-bold" },
            "Map Fields"
          ),
          /* @__PURE__ */ React.createElement(
            "p",
            { className: "text-muted-foreground" },
            "Link PDF fields for ",
            /* @__PURE__ */ React.createElement(
              "strong",
              null,
              selectedTemplate.name
            )
          )
        )
      ),
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-6" },
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "space-y-6" },
          !selectedTemplate.detectedFields ||
            selectedTemplate.detectedFields.length === 0
            ? /* @__PURE__ */ React.createElement(
                "div",
                { className: "text-center py-8" },
                /* @__PURE__ */ React.createElement(AlertCircle, {
                  className: "w-12 h-12 text-amber-500 mx-auto mb-3",
                }),
                /* @__PURE__ */ React.createElement(
                  "p",
                  { className: "text-lg font-medium" },
                  "No fields detected in this PDF"
                ),
                /* @__PURE__ */ React.createElement(
                  "p",
                  { className: "text-muted-foreground" },
                  "This template cannot be mapped."
                )
              )
            : /* @__PURE__ */ React.createElement(
                React.Fragment,
                null,
                /* @__PURE__ */ React.createElement(
                  "div",
                  {
                    className:
                      "flex items-center justify-between pb-4 border-b",
                  },
                  /* @__PURE__ */ React.createElement(
                    "div",
                    {
                      className:
                        "grid grid-cols-2 gap-4 flex-1 font-semibold text-sm",
                    },
                    /* @__PURE__ */ React.createElement(
                      "div",
                      null,
                      "PDF Field Name"
                    ),
                    /* @__PURE__ */ React.createElement(
                      "div",
                      null,
                      "Map to Invoice Data"
                    )
                  ),
                  /* @__PURE__ */ React.createElement(
                    Button,
                    {
                      onClick: handleAutoMatch,
                      variant: "outline",
                      size: "sm",
                      className: "gap-2 ml-4 whitespace-nowrap",
                    },
                    /* @__PURE__ */ React.createElement(Zap, {
                      className: "w-4 h-4",
                    }),
                    "Auto-Match"
                  )
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "space-y-4 max-h-[60vh] overflow-y-auto pr-2" },
                  selectedTemplate.detectedFields.map(field =>
                    /* @__PURE__ */ React.createElement(
                      "div",
                      {
                        key: field,
                        className: "grid grid-cols-2 gap-4 items-center",
                      },
                      /* @__PURE__ */ React.createElement(
                        "div",
                        {
                          className:
                            "font-mono text-sm bg-muted px-2 py-1 rounded truncate",
                        },
                        field
                      ),
                      /* @__PURE__ */ React.createElement(
                        "select",
                        {
                          className:
                            "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
                          value: mappings[field] || "Leave Blank",
                          onChange: e =>
                            handleMappingChange(field, e.target.value),
                        },
                        MAPPING_OPTIONS.map(option =>
                          /* @__PURE__ */ React.createElement(
                            "option",
                            { key: option, value: option },
                            option
                          )
                        )
                      )
                    )
                  )
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "flex justify-end gap-3 pt-6 border-t" },
                  /* @__PURE__ */ React.createElement(
                    Button,
                    {
                      variant: "outline",
                      onClick: () => setSelectedTemplate(null),
                      disabled: isSavingMappings,
                    },
                    "Cancel"
                  ),
                  /* @__PURE__ */ React.createElement(
                    Button,
                    {
                      onClick: handleSaveMappings,
                      disabled: isSavingMappings,
                      className: "gap-2",
                    },
                    isSavingMappings
                      ? /* @__PURE__ */ React.createElement(Loader2, {
                          className: "w-4 h-4 animate-spin",
                        })
                      : /* @__PURE__ */ React.createElement(Save, {
                          className: "w-4 h-4",
                        }),
                    "Save Mapping"
                  )
                )
              )
        )
      )
    );
  }
  return /* @__PURE__ */ React.createElement(
    "div",
    { className: "space-y-6" },
    /* @__PURE__ */ React.createElement(
      "div",
      { className: "flex justify-between items-center" },
      /* @__PURE__ */ React.createElement(
        "div",
        null,
        /* @__PURE__ */ React.createElement(
          "h1",
          { className: "text-3xl font-bold" },
          "Templates"
        ),
        /* @__PURE__ */ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          "Manage your invoice templates"
        )
      ),
      /* @__PURE__ */ React.createElement(
        Button,
        {
          onClick: () => fileInputRef.current?.click(),
          disabled: isUploading || isLoading,
          className: "gap-2",
        },
        isUploading
          ? /* @__PURE__ */ React.createElement(
              React.Fragment,
              null,
              /* @__PURE__ */ React.createElement(Loader2, {
                className: "w-4 h-4 animate-spin",
              }),
              uploadProgress > 0 ? `Uploading ${uploadProgress}%` : "Preparing..."
            )
          : /* @__PURE__ */ React.createElement(
              React.Fragment,
              null,
              /* @__PURE__ */ React.createElement(Upload, {
                className: "w-4 h-4",
              }),
              "Upload PDF"
            )
      )
    ),
    /* @__PURE__ */ React.createElement("input", {
      ref: fileInputRef,
      type: "file",
      accept: ".pdf",
      onChange: handleFileSelect,
      className: "hidden",
    }),
    /* @__PURE__ */ React.createElement(
      Card,
      {
        className:
          "border-2 border-dashed p-8 text-center cursor-pointer hover:bg-muted/50 transition-colors",
        onClick: () => fileInputRef.current?.click(),
      },
      /* @__PURE__ */ React.createElement(
        "div",
        { className: "flex flex-col items-center gap-3" },
        /* @__PURE__ */ React.createElement(FileText, {
          className: "w-12 h-12 text-muted-foreground",
        }),
        /* @__PURE__ */ React.createElement(
          "div",
          null,
          /* @__PURE__ */ React.createElement(
            "p",
            { className: "font-medium" },
            "Drag and drop your PDF here"
          ),
          /* @__PURE__ */ React.createElement(
            "p",
            { className: "text-sm text-muted-foreground" },
            "or click to browse"
          ),
          /* @__PURE__ */ React.createElement(
            "p",
            { className: "text-xs text-muted-foreground mt-1" },
            "Max file size: 10MB"
          )
        )
      )
    ),
    typeof window !== "undefined" &&
      localStorage.getItem("invoice_templates") &&
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-4 bg-blue-50 border-blue-200" },
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "flex items-center justify-between" },
          /* @__PURE__ */ React.createElement(
            "div",
            null,
            /* @__PURE__ */ React.createElement(
              "p",
              { className: "font-medium text-blue-900" },
              "Templates found in local storage"
            ),
            /* @__PURE__ */ React.createElement(
              "p",
              { className: "text-sm text-blue-800" },
              "Migrate your existing templates to Firestore for cloud backup"
            )
          ),
          /* @__PURE__ */ React.createElement(
            Button,
            {
              onClick: handleMigrateFromLocalStorage,
              disabled: isMigrating,
              variant: "outline",
              size: "sm",
              className: "gap-2",
            },
            isMigrating
              ? /* @__PURE__ */ React.createElement(
                  React.Fragment,
                  null,
                  /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin",
                  }),
                  "Migrating..."
                )
              : "Migrate Now"
          )
        )
      ),
    isLoading
      ? /* @__PURE__ */ React.createElement(
          Card,
          { className: "p-8 text-center" },
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "flex items-center justify-center gap-2" },
            /* @__PURE__ */ React.createElement(Loader2, {
              className: "w-5 h-5 animate-spin",
            }),
            /* @__PURE__ */ React.createElement(
              "p",
              { className: "text-muted-foreground" },
              "Loading templates..."
            )
          )
        )
      : templates.length === 0
        ? /* @__PURE__ */ React.createElement(
            Card,
            { className: "p-8 text-center text-muted-foreground" },
            /* @__PURE__ */ React.createElement(
              "p",
              null,
              "No templates uploaded yet. Upload your first PDF template to get started."
            )
          )
        : /* @__PURE__ */ React.createElement(
            "div",
            { className: "grid gap-4" },
            templates.map(template =>
              /* @__PURE__ */ React.createElement(
                Card,
                { key: template.id, className: "p-4" },
                /* @__PURE__ */ React.createElement(
                  "div",
                  { className: "flex items-center justify-between" },
                  /* @__PURE__ */ React.createElement(
                    "div",
                    { className: "flex items-center gap-4 flex-1" },
                    /* @__PURE__ */ React.createElement(FileText, {
                      className: "w-8 h-8 text-primary shrink-0",
                    }),
                    /* @__PURE__ */ React.createElement(
                      "div",
                      { className: "flex-1 min-w-0" },
                      /* @__PURE__ */ React.createElement(
                        "p",
                        { className: "font-medium truncate" },
                        template.name
                      ),
                      /* @__PURE__ */ React.createElement(
                        "div",
                        {
                          className:
                            "flex items-center gap-2 mt-1 text-sm text-muted-foreground",
                        },
                        /* @__PURE__ */ React.createElement(
                          "span",
                          null,
                          formatFileSize(template.size)
                        ),
                        /* @__PURE__ */ React.createElement(
                          "span",
                          null,
                          "\u2022"
                        ),
                        /* @__PURE__ */ React.createElement(
                          "span",
                          null,
                          template.uploadedAt
                        )
                      ),
                      /* @__PURE__ */ React.createElement(
                        "div",
                        { className: "flex items-center gap-2 mt-2" },
                        template.detectedFields &&
                          template.detectedFields.length > 0
                          ? /* @__PURE__ */ React.createElement(
                              React.Fragment,
                              null,
                              /* @__PURE__ */ React.createElement(
                                CheckCircle2,
                                { className: "w-4 h-4 text-green-600" }
                              ),
                              /* @__PURE__ */ React.createElement(
                                "span",
                                {
                                  className:
                                    "text-sm font-medium text-green-700",
                                },
                                template.detectedFields.length,
                                " field",
                                template.detectedFields.length !== 1 ? "s" : "",
                                " detected"
                              )
                            )
                          : /* @__PURE__ */ React.createElement(
                              React.Fragment,
                              null,
                              /* @__PURE__ */ React.createElement(AlertCircle, {
                                className: "w-4 h-4 text-amber-600",
                              }),
                              /* @__PURE__ */ React.createElement(
                                "span",
                                {
                                  className:
                                    "text-sm font-medium text-amber-700",
                                },
                                "This PDF has no fillable fields"
                              )
                            )
                      )
                    )
                  ),
                  /* @__PURE__ */ React.createElement(
                    "div",
                    { className: "flex items-center gap-2" },
                    /* @__PURE__ */ React.createElement(
                      Button,
                      {
                        variant: "outline",
                        size: "sm",
                        onClick: () => handleOpenMapping(template),
                        className: "gap-1",
                        disabled:
                          !template.detectedFields ||
                          template.detectedFields.length === 0,
                      },
                      /* @__PURE__ */ React.createElement(Settings2, {
                        className: "w-4 h-4",
                      }),
                      "Map Fields"
                    ),
                    /* @__PURE__ */ React.createElement(
                      Button,
                      {
                        variant: "ghost",
                        size: "sm",
                        onClick: () => handleDownload(template),
                        className: "gap-1",
                      },
                      /* @__PURE__ */ React.createElement(Download, {
                        className: "w-4 h-4",
                      }),
                      "Download"
                    ),
                    /* @__PURE__ */ React.createElement(
                      Button,
                      {
                        variant: "ghost",
                        size: "sm",
                        onClick: () => handleDelete(template.id, template.name),
                        className:
                          "gap-1 text-destructive hover:text-destructive",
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
          ),
    templates.length > 0 &&
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-4 bg-muted/50" },
        /* @__PURE__ */ React.createElement(
          "p",
          { className: "text-sm text-muted-foreground" },
          /* @__PURE__ */ React.createElement("strong", null, templates.length),
          " template",
          templates.length !== 1 ? "s" : "",
          " stored in Firestore"
        )
      )
  );
}
export { Templates as default };
