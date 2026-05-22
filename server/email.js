import { ENV } from "./_core/env.js";
function buildInvoiceEmailHtml(payload) {
  const {
    providerName,
    invoiceNumber,
    invoiceDate,
    totalAmount,
    currency,
    clientName,
    customMessage,
    providerEmail
  } = payload;
  const formattedAmount = parseFloat(totalAmount || "0").toFixed(2);
  const bodyText = customMessage || `Please find attached your invoice <strong>${invoiceNumber}</strong> for <strong>${currency} $${formattedAmount}</strong>. If you have any questions, please don't hesitate to get in touch.`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Invoice ${invoiceNumber}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f4f4f5; margin: 0; padding: 0; }
    .wrapper { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .header { background: #2c5f2e; padding: 32px 40px; }
    .header h1 { color: #ffffff; margin: 0; font-size: 22px; font-weight: 600; }
    .header p { color: #d1fae5; margin: 4px 0 0; font-size: 14px; }
    .body { padding: 32px 40px; }
    .greeting { font-size: 16px; color: #111827; margin-bottom: 16px; }
    .message { font-size: 15px; color: #374151; line-height: 1.6; }
    .detail-box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 20px 24px; margin: 24px 0; }
    .detail-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; color: #374151; border-bottom: 1px solid #f3f4f6; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #6b7280; }
    .detail-value { font-weight: 500; }
    .amount-row .detail-value { color: #2c5f2e; font-size: 16px; font-weight: 700; }
    .footer { background: #f9fafb; padding: 20px 40px; border-top: 1px solid #e5e7eb; }
    .footer p { font-size: 12px; color: #9ca3af; margin: 0; }
    .footer a { color: #2c5f2e; text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>Invoice ${invoiceNumber}</h1>
      <p>from ${providerName}</p>
    </div>
    <div class="body">
      <p class="greeting">Dear ${clientName || "Client"},</p>
      <p class="message">${bodyText}</p>

      <div class="detail-box">
        <div class="detail-row">
          <span class="detail-label">Invoice Number</span>
          <span class="detail-value">${invoiceNumber}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Invoice Date</span>
          <span class="detail-value">${invoiceDate}</span>
        </div>
        <div class="detail-row amount-row">
          <span class="detail-label">Amount Due</span>
          <span class="detail-value">${currency} $${formattedAmount}</span>
        </div>
      </div>

      <p class="message">
        If you have any questions about this invoice, please contact
        <a href="mailto:${providerEmail}">${providerEmail || providerName}</a>.
      </p>
    </div>
    <div class="footer">
      <p>This email was sent by ${providerName} via InvoiceFlow &mdash; NDIS Invoice Management.</p>
    </div>
  </div>
</body>
</html>`;
}
function buildInvoiceEmailText(payload) {
  const { providerName, invoiceNumber, invoiceDate, totalAmount, currency, clientName, customMessage, providerEmail } = payload;
  const formattedAmount = parseFloat(totalAmount || "0").toFixed(2);
  return [
    `Invoice ${invoiceNumber} from ${providerName}`,
    ``,
    `Dear ${clientName || "Client"},`,
    ``,
    customMessage || `Please find your invoice ${invoiceNumber} for ${currency} $${formattedAmount} attached.`,
    ``,
    `Invoice Details:`,
    `  Invoice Number : ${invoiceNumber}`,
    `  Date           : ${invoiceDate}`,
    `  Amount Due     : ${currency} $${formattedAmount}`,
    ``,
    `Questions? Contact ${providerEmail || providerName}.`,
    ``,
    `\u2014`,
    `Sent via InvoiceFlow NDIS Invoice Management`
  ].join("\n");
}
async function sendInvoiceEmail(payload) {
  if (!ENV.resendApiKey) {
    console.error("[Email] RESEND_API_KEY is not set");
    return { success: false, error: "Email service not configured (missing RESEND_API_KEY)" };
  }
  const subject = `Invoice ${payload.invoiceNumber} from ${payload.providerName} \u2014 ${payload.currency} $${parseFloat(payload.totalAmount || "0").toFixed(2)}`;
  try {
    const formData = new FormData();
    formData.append("from", `${payload.providerName} via InvoiceFlow <${ENV.emailFromAddress}>`);
    formData.append("to", payload.to);
    if (payload.providerEmail) {
      formData.append("reply_to", payload.providerEmail);
    }
    formData.append("subject", subject);
    formData.append("html", buildInvoiceEmailHtml(payload));
    formData.append("text", buildInvoiceEmailText(payload));
    if (payload.pdfBuffer) {
      formData.append("attachments", payload.pdfBuffer, `Invoice-${payload.invoiceNumber}.pdf`);
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ENV.resendApiKey}`
      },
      body: formData
    });
    const data = await response.json();
    if (!response.ok) {
      const errMsg = data.message || `Resend API error ${response.status}`;
      console.error("[Email] Resend error:", errMsg, data);
      return { success: false, error: errMsg };
    }
    const pdfStatus = payload.pdfBuffer ? " with PDF" : "";
    console.log(`[Email] Sent invoice ${payload.invoiceNumber} to ${payload.to}${pdfStatus} (id: ${data.id})`);
    return { success: true, messageId: data.id };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[Email] Network error:", errMsg);
    return { success: false, error: errMsg };
  }
}
export {
  sendInvoiceEmail
};
