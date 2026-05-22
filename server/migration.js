function toDecimalString(value) {
  if (value === void 0 || value === null || value === "") return null;
  const n = parseFloat(String(value));
  return isNaN(n) ? null : n.toFixed(2);
}
const VALID_STATUSES = ["Draft", "Sent", "Paid", "Unpaid"];
function normaliseStatus(raw) {
  if (!raw) return "Draft";
  const matched = VALID_STATUSES.find(
    (s) => s.toLowerCase() === raw.trim().toLowerCase()
  );
  return matched ?? "Draft";
}
function generateInvoiceNumber(index) {
  return `MIGRATED-${String(index + 1).padStart(4, "0")}`;
}
function normaliseDate(raw) {
  if (!raw) return null;
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw);
  if (iso) return raw;
  const parts = raw.split("/");
  if (parts.length === 3) {
    const [d, m, y] = parts;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return null;
}
function transformRecord(raw, index) {
  const errors = [];
  const warnings = [];
  let invoiceNumber = raw.invoiceNumber?.trim() ?? "";
  if (!invoiceNumber) {
    invoiceNumber = generateInvoiceNumber(index);
    warnings.push({ field: "invoiceNumber", message: `Missing \u2014 auto-assigned "${invoiceNumber}"` });
  }
  const rawDate = raw.invoiceDate ?? raw.month ?? null;
  const invoiceDate = normaliseDate(rawDate);
  if (!invoiceDate) {
    errors.push({ field: "invoiceDate", message: "Missing or unparseable invoice date \u2014 record cannot be imported" });
  }
  if (!raw.deptNumber) warnings.push({ field: "deptNumber", message: "NDIS participant number is missing" });
  if (!raw.providerName) warnings.push({ field: "providerName", message: "Provider name is missing" });
  if (!raw.clientName) warnings.push({ field: "clientName", message: "Client name is missing" });
  const serviceRows = (raw.serviceRows ?? []).map((r, ri) => {
    const rowDate = normaliseDate(r.date);
    return {
      date: rowDate ?? void 0,
      startTime: r.startTime ?? void 0,
      endTime: r.endTime ?? void 0,
      description: r.description ?? void 0,
      hours: toDecimalString(r.hours) ?? void 0,
      rate: toDecimalString(r.rate) ?? void 0,
      amount: toDecimalString(r.amount) ?? void 0
    };
    void ri;
  });
  const invoice = {
    invoiceNumber,
    invoiceDate: invoiceDate ?? "1970-01-01",
    // placeholder if errored
    status: normaliseStatus(raw.status),
    month: raw.month ?? null,
    providerName: raw.providerName ?? null,
    providerTitle: raw.providerTitle ?? null,
    providerAddress: raw.providerAddress ?? null,
    providerEmail: raw.providerEmail ?? null,
    providerPhone: raw.providerPhone ?? null,
    clientName: raw.clientName ?? null,
    clientAddress: raw.clientAddress ?? null,
    clientEmail: raw.clientEmail ?? null,
    deptNumber: raw.deptNumber ?? null,
    fiscalAgent: raw.fiscalAgent ?? null,
    legalGuardian: raw.legalGuardian ?? null,
    npiNumber: raw.npiNumber ?? null,
    einSsn: raw.einSsn ?? null,
    totalHours: toDecimalString(raw.totalHours),
    totalAmount: toDecimalString(raw.totalAmount),
    rateDisplay: raw.rateDisplay ?? null,
    currency: raw.currency ?? "AUD",
    clientSignatureData: raw.clientSignatureData ?? null,
    providerSignatureData: raw.providerSignatureData ?? null
  };
  return {
    invoice,
    serviceRows,
    warnings,
    errors,
    isValid: errors.length === 0
  };
}
function transformBatch(records) {
  const transformed = records.map((r, i) => transformRecord(r, i));
  return {
    total: transformed.length,
    valid: transformed.filter((r) => r.isValid).length,
    invalid: transformed.filter((r) => !r.isValid).length,
    records: transformed
  };
}
export {
  transformBatch,
  transformRecord
};
