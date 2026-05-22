import { describe, it, expect } from "vitest";
import { generateInvoicePDF } from "../../server/pdf.js";
const baseInvoice = {
  invoiceNumber: "INV-2025-001",
  invoiceDate: "2025-05-15",
  month: "May 2025",
  status: "Sent",
  providerName: "Jane Smith",
  providerTitle: "Support Worker",
  providerAddress: "123 Provider St, Sydney NSW 2000",
  providerEmail: "jane@provider.com.au",
  providerPhone: "0412 345 678",
  clientName: "John Doe",
  clientAddress: "45 Participant Ave, Melbourne VIC 3000",
  clientEmail: "john@participant.com.au",
  deptNumber: "DEPT-001",
  fiscalAgent: "NDIS Plan Manager Pty Ltd",
  legalGuardian: "Mary Doe",
  npiNumber: "43000012345",
  einSsn: "12 345 678 901",
  totalHours: "8.50",
  totalAmount: "850.00",
  rateDisplay: "$100.00/hr",
  currency: "AUD",
  bizName: "Support Services Pty Ltd",
  colorTheme: "#2c5f2e",
};
const baseServiceRows = [
  {
    date: "2025-05-01",
    startTime: "09:00",
    endTime: "13:00",
    description: "Community participation support",
    hours: "4.00",
    rate: "100.00",
    amount: "400.00",
  },
  {
    date: "2025-05-08",
    startTime: "10:00",
    endTime: "14:30",
    description: "Daily living assistance",
    hours: "4.50",
    rate: "100.00",
    amount: "450.00",
  },
];
describe("generateInvoicePDF", () => {
  it("returns a Buffer starting with PDF magic bytes", async () => {
    const buf = await generateInvoicePDF({
      invoice: baseInvoice,
      serviceRows: baseServiceRows,
    });
    expect(buf).toBeInstanceOf(Buffer);
    expect(buf.length).toBeGreaterThan(500);
    expect(buf.slice(0, 5).toString("ascii")).toBe("%PDF-");
  });
  it("handles an invoice with no service rows", async () => {
    const buf = await generateInvoicePDF({
      invoice: baseInvoice,
      serviceRows: [],
    });
    expect(buf.slice(0, 5).toString("ascii")).toBe("%PDF-");
  });
  it("handles null / undefined optional fields gracefully", async () => {
    const sparseInvoice = {
      invoiceNumber: "INV-2025-002",
      invoiceDate: "2025-05-15",
    };
    const buf = await generateInvoicePDF({
      invoice: sparseInvoice,
      serviceRows: [],
    });
    expect(buf.slice(0, 5).toString("ascii")).toBe("%PDF-");
  });
  it("generates a larger PDF when service rows are present", async () => {
    const withRows = await generateInvoicePDF({
      invoice: baseInvoice,
      serviceRows: baseServiceRows,
    });
    const noRows = await generateInvoicePDF({
      invoice: baseInvoice,
      serviceRows: [],
    });
    expect(withRows.length).toBeGreaterThan(noRows.length);
  });
  it("does not throw when logoBuffer is null", async () => {
    await expect(
      generateInvoicePDF({
        invoice: baseInvoice,
        serviceRows: baseServiceRows,
        logoBuffer: null,
      })
    ).resolves.toBeInstanceOf(Buffer);
  });
  it("accepts a custom colorTheme without throwing", async () => {
    const invoice = { ...baseInvoice, colorTheme: "#1a3c8f" };
    const buf = await generateInvoicePDF({
      invoice,
      serviceRows: baseServiceRows,
    });
    expect(buf.slice(0, 5).toString("ascii")).toBe("%PDF-");
  });
  it("handles signature data fields (base64 strings) without throwing", async () => {
    const minPng =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
    const invoice = {
      ...baseInvoice,
      clientSignatureData: `data:image/png;base64,${minPng}`,
      providerSignatureData: `data:image/png;base64,${minPng}`,
    };
    await expect(
      generateInvoicePDF({ invoice, serviceRows: baseServiceRows })
    ).resolves.toBeInstanceOf(Buffer);
  });
});
