import { describe, it, expect } from "vitest";
import { transformBatch, transformRecord } from "../../server/migration.js";
function toDecimalString(value) {
  if (value === void 0 || value === null || value === "") return null;
  const n = parseFloat(String(value));
  return isNaN(n) ? null : n.toFixed(2);
}
describe("migration transformRecord", () => {
  it("normalises dates and numbers", () => {
    const raw = {
      invoiceNumber: "",
      invoiceDate: "15/05/2025",
      totalAmount: "100.5",
      serviceRows: [{ date: "15/05/2025", hours: "2", rate: "50" }],
    };
    const res = transformRecord(raw, 0);
    expect(res.invoice.invoiceNumber).toMatch(/MIGRATED-/);
    expect(res.invoice.invoiceDate).toBe("2025-05-15");
    expect(res.invoice.totalAmount).toBe("100.50");
  });
});
