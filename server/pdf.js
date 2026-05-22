import PDFDocument from "pdfkit";
const fmt = {
  currency: (val, symbol = "$") => {
    const n = parseFloat(String(val ?? 0));
    return isNaN(n) ? `${symbol}0.00` : `${symbol}${n.toFixed(2)}`;
  },
  hours: (val) => {
    const n = parseFloat(String(val ?? 0));
    return isNaN(n) ? "0.00" : n.toFixed(2);
  },
  text: (val, fallback = "\u2014") => val?.trim() || fallback
};
function stripDataUrl(dataUrl) {
  try {
    const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
    return Buffer.from(base64, "base64");
  } catch {
    return null;
  }
}
async function generateInvoicePDF(opts) {
  return new Promise((resolve, reject) => {
    const { invoice, serviceRows, logoBuffer } = opts;
    const theme = invoice.colorTheme || "#2c5f2e";
    const currencySymbol = invoice.currency === "AUD" ? "A$" : invoice.currency === "USD" ? "$" : "$";
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: {
        Title: `Invoice ${invoice.invoiceNumber}`,
        Author: invoice.providerName || invoice.bizName || "NDIS Provider",
        Subject: "NDIS Tax Invoice"
      }
    });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    const PAGE_W = 595.28;
    const MARGIN = 40;
    const CONTENT_W = PAGE_W - MARGIN * 2;
    let y = 0;
    const HEADER_H = 90;
    doc.rect(0, 0, PAGE_W, HEADER_H).fill(theme);
    y = HEADER_H;
    let logoX = MARGIN;
    if (logoBuffer) {
      try {
        doc.image(logoBuffer, logoX, 15, { height: 60, fit: [120, 60] });
        logoX += 130;
      } catch {
      }
    }
    const bizName = invoice.bizName || invoice.providerName || "";
    if (bizName) {
      doc.font("Helvetica-Bold").fontSize(16).fillColor("#ffffff").text(bizName, logoX, 25, { width: CONTENT_W - 160 });
    }
    doc.font("Helvetica-Bold").fontSize(13).fillColor("#ffffff").text("TAX INVOICE", MARGIN, 38, { width: CONTENT_W, align: "right" });
    doc.font("Helvetica").fontSize(9).fillColor("#ffffff").text(`Invoice #${invoice.invoiceNumber}`, MARGIN, 56, { width: CONTENT_W, align: "right" }).text(`Date: ${invoice.invoiceDate}`, MARGIN, 68, { width: CONTENT_W, align: "right" });
    y += 16;
    const COL_W = CONTENT_W / 2 - 8;
    const COL2_X = MARGIN + COL_W + 16;
    doc.font("Helvetica-Bold").fontSize(9).fillColor(theme).text("PROVIDER DETAILS", MARGIN, y);
    doc.font("Helvetica-Bold").fontSize(9).fillColor(theme).text("PARTICIPANT / CLIENT DETAILS", COL2_X, y);
    y += 14;
    const fieldLine = (label, value, x, yPos, w = COL_W) => {
      doc.font("Helvetica").fontSize(8).fillColor("#555555").text(label, x, yPos, { width: w });
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#111111").text(value, x, yPos + 10, { width: w });
      return yPos + 24;
    };
    const provFields = [
      ["Name", fmt.text(invoice.providerName)],
      ["Title", fmt.text(invoice.providerTitle)],
      ["Address", fmt.text(invoice.providerAddress)],
      ["Email", fmt.text(invoice.providerEmail)],
      ["Phone", fmt.text(invoice.providerPhone)]
    ];
    const clientFields = [
      ["Name", fmt.text(invoice.clientName)],
      ["Address", fmt.text(invoice.clientAddress)],
      ["Email", fmt.text(invoice.clientEmail)]
    ];
    let provY = y;
    let cliY = y;
    for (const [label, value] of provFields) {
      provY = fieldLine(label, value, MARGIN, provY);
    }
    for (const [label, value] of clientFields) {
      cliY = fieldLine(label, value, COL2_X, cliY);
    }
    y = Math.max(provY, cliY) + 8;
    doc.rect(MARGIN, y, CONTENT_W, 14).fill("#f0f4f0");
    doc.font("Helvetica-Bold").fontSize(8).fillColor(theme).text("NDIS COMPLIANCE INFORMATION", MARGIN + 6, y + 3);
    y += 18;
    const ndisFields = [
      ["NDIS Participant No.", fmt.text(invoice.npiNumber)],
      ["Dept Number", fmt.text(invoice.deptNumber)],
      ["Fiscal Agent", fmt.text(invoice.fiscalAgent)],
      ["Legal Guardian", fmt.text(invoice.legalGuardian)],
      ["ABN", fmt.text(invoice.einSsn)]
    ];
    const NDIS_COL_W = CONTENT_W / ndisFields.length;
    ndisFields.forEach(([label, value], i) => {
      const x = MARGIN + i * NDIS_COL_W;
      doc.font("Helvetica").fontSize(7).fillColor("#555555").text(label, x, y, { width: NDIS_COL_W - 4 });
      doc.font("Helvetica-Bold").fontSize(8).fillColor("#111111").text(value, x, y + 9, { width: NDIS_COL_W - 4 });
    });
    y += 28;
    const TABLE_COLS = {
      date: { x: MARGIN, w: 60, label: "Date" },
      start: { x: MARGIN + 60, w: 44, label: "Start" },
      end: { x: MARGIN + 104, w: 44, label: "End" },
      desc: { x: MARGIN + 148, w: 160, label: "Description" },
      hours: { x: MARGIN + 308, w: 50, label: "Hours" },
      rate: { x: MARGIN + 358, w: 60, label: "Rate" },
      amount: { x: MARGIN + 418, w: 57, label: "Amount" }
    };
    doc.rect(MARGIN, y, CONTENT_W, 16).fill(theme);
    doc.font("Helvetica-Bold").fontSize(8).fillColor("#ffffff");
    for (const col of Object.values(TABLE_COLS)) {
      doc.text(col.label, col.x + 2, y + 4, { width: col.w - 4 });
    }
    y += 16;
    let rowAlt = false;
    for (const row of serviceRows) {
      const rowH = 18;
      if (rowAlt) doc.rect(MARGIN, y, CONTENT_W, rowH).fill("#f9fafb");
      rowAlt = !rowAlt;
      doc.font("Helvetica").fontSize(8).fillColor("#111111");
      doc.text(fmt.text(row.date, ""), TABLE_COLS.date.x + 2, y + 5, { width: TABLE_COLS.date.w - 4 });
      doc.text(fmt.text(row.startTime, ""), TABLE_COLS.start.x + 2, y + 5, { width: TABLE_COLS.start.w - 4 });
      doc.text(fmt.text(row.endTime, ""), TABLE_COLS.end.x + 2, y + 5, { width: TABLE_COLS.end.w - 4 });
      doc.text(fmt.text(row.description, ""), TABLE_COLS.desc.x + 2, y + 5, { width: TABLE_COLS.desc.w - 4, lineBreak: false });
      doc.text(fmt.hours(row.hours), TABLE_COLS.hours.x + 2, y + 5, { width: TABLE_COLS.hours.w - 4 });
      doc.text(fmt.currency(row.rate, currencySymbol), TABLE_COLS.rate.x + 2, y + 5, { width: TABLE_COLS.rate.w - 4 });
      doc.text(fmt.currency(row.amount, currencySymbol), TABLE_COLS.amount.x + 2, y + 5, { width: TABLE_COLS.amount.w - 4 });
      doc.moveTo(MARGIN, y + rowH).lineTo(MARGIN + CONTENT_W, y + rowH).strokeColor("#e5e7eb").lineWidth(0.5).stroke();
      y += rowH;
    }
    doc.rect(MARGIN, y, CONTENT_W, 22).fill("#f0f4f0");
    doc.font("Helvetica-Bold").fontSize(9).fillColor(theme).text(`Total Hours: ${fmt.hours(invoice.totalHours)}`, MARGIN + 4, y + 7, { width: 200 }).text(
      `Total: ${fmt.currency(invoice.totalAmount, currencySymbol)}`,
      MARGIN,
      y + 7,
      { width: CONTENT_W - 4, align: "right" }
    );
    y += 30;
    if (invoice.month) {
      doc.font("Helvetica").fontSize(8).fillColor("#555555").text(`Billing period: ${invoice.month}`, MARGIN, y);
      y += 14;
    }
    y += 10;
    const SIG_W = CONTENT_W / 2 - 10;
    const SIG_H = 60;
    doc.rect(MARGIN, y, SIG_W, SIG_H).strokeColor("#d1d5db").lineWidth(1).stroke();
    doc.font("Helvetica").fontSize(7).fillColor("#555555").text("Client / Participant Signature", MARGIN + 4, y + 4);
    if (invoice.clientSignatureData) {
      const sigBuf = stripDataUrl(invoice.clientSignatureData);
      if (sigBuf) {
        try {
          doc.image(sigBuf, MARGIN + 4, y + 14, { height: 38, fit: [SIG_W - 8, 38] });
        } catch {
        }
      }
    }
    const pSigX = MARGIN + SIG_W + 20;
    doc.rect(pSigX, y, SIG_W, SIG_H).strokeColor("#d1d5db").lineWidth(1).stroke();
    doc.font("Helvetica").fontSize(7).fillColor("#555555").text("Provider Signature", pSigX + 4, y + 4);
    if (invoice.providerSignatureData) {
      const sigBuf = stripDataUrl(invoice.providerSignatureData);
      if (sigBuf) {
        try {
          doc.image(sigBuf, pSigX + 4, y + 14, { height: 38, fit: [SIG_W - 8, 38] });
        } catch {
        }
      }
    }
    y += SIG_H + 12;
    doc.font("Helvetica").fontSize(7).fillColor("#9ca3af").text(
      "This is a tax invoice for NDIS services provided. Please retain for your records. For queries, contact the provider listed above.",
      MARGIN,
      y,
      { width: CONTENT_W, align: "center" }
    );
    doc.rect(10, 10, PAGE_W - 20, doc.page.height - 20).strokeColor(theme).lineWidth(1.5).stroke();
    doc.end();
  });
}
export {
  generateInvoicePDF
};
