// src/lib/emails.ts
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "info@helvetiawood.ch";
const FROM_EMAIL = process.env.FROM_EMAIL || "HelvetiaWood <noreply@helvetiawood.ch>";

function formatPrice(price: number): string {
  return `CHF ${price.toFixed(2).replace(".", ",")}`;
}

function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    VORKASSE: "Vorkasse (Banküberweisung)",
    RECHNUNG: "Kauf auf Rechnung",
  };
  return labels[method] || method;
}

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  streetAddress: string;
  plz: string;
  ort: string;
  kanton: string;
  paymentMethod: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: Array<{
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  note?: string | null;
  createdAt: Date | string;
}

// Generate HTML for order items table
function generateItemsHtml(items: OrderEmailData["items"]): string {
  return items
    .map(
      (item) => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 12px 8px; font-family: system-ui, sans-serif;">${item.productName}</td>
      <td style="padding: 12px 8px; text-align: center; font-family: system-ui, sans-serif;">${item.quantity}</td>
      <td style="padding: 12px 8px; text-align: right; font-family: system-ui, sans-serif;">${formatPrice(item.unitPrice)}</td>
      <td style="padding: 12px 8px; text-align: right; font-family: system-ui, sans-serif; font-weight: 600;">${formatPrice(item.lineTotal)}</td>
    </tr>
  `
    )
    .join("");
}

// Admin email template
function generateAdminEmailHtml(data: OrderEmailData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
        <!-- Header -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: linear-gradient(135deg, #1e3a2e 0%, #2d5a3d 100%); padding: 32px;">
          <tr>
            <td style="text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">🔔 Neue Bestellung</h1>
              <p style="margin: 8px 0 0; color: #d1d5db; font-size: 16px;">Bestellnummer: <strong style="color: #fbbf24;">${data.orderNumber}</strong></p>
            </td>
          </tr>
        </table>

        <!-- Content -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 32px;">
          <tr>
            <td>
              <!-- Customer Info -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="background-color: #f9fafb; border-radius: 8px; padding: 20px;">
                    <h2 style="margin: 0 0 16px; font-size: 18px; color: #111827; border-bottom: 2px solid #1e3a2e; padding-bottom: 8px;">👤 Kundendaten</h2>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 4px 0; color: #6b7280; font-size: 14px; width: 120px;">Name:</td>
                        <td style="padding: 4px 0; color: #111827; font-size: 14px; font-weight: 600;">${data.customerName}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; color: #6b7280; font-size: 14px;">E-Mail:</td>
                        <td style="padding: 4px 0; color: #111827; font-size: 14px;">${data.customerEmail}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; color: #6b7280; font-size: 14px;">Telefon:</td>
                        <td style="padding: 4px 0; color: #111827; font-size: 14px;">${data.customerPhone}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; color: #6b7280; font-size: 14px;">Adresse:</td>
                        <td style="padding: 4px 0; color: #111827; font-size: 14px;">${data.streetAddress}, ${data.plz} ${data.ort}, ${data.kanton}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; color: #6b7280; font-size: 14px;">Zahlung:</td>
                        <td style="padding: 4px 0; color: #111827; font-size: 14px; font-weight: 600;">${getPaymentMethodLabel(data.paymentMethod)}</td>
                      </tr>
                      ${data.note ? `
                      <tr>
                        <td style="padding: 4px 0; color: #6b7280; font-size: 14px; vertical-align: top;">Bemerkung:</td>
                        <td style="padding: 4px 0; color: #111827; font-size: 14px;">${data.note}</td>
                      </tr>
                      ` : ""}
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Order Items -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td>
                    <h2 style="margin: 0 0 16px; font-size: 18px; color: #111827; border-bottom: 2px solid #1e3a2e; padding-bottom: 8px;">📦 Bestellte Artikel</h2>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                      <tr style="background-color: #1e3a2e;">
                        <th style="padding: 12px 8px; text-align: left; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Produkt</th>
                        <th style="padding: 12px 8px; text-align: center; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Menge</th>
                        <th style="padding: 12px 8px; text-align: right; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Einzelpreis</th>
                        <th style="padding: 12px 8px; text-align: right; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Gesamt</th>
                      </tr>
                      ${generateItemsHtml(data.items)}
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Totals -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; border-radius: 8px; padding: 20px;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Zwischensumme:</td>
                  <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 14px;">${formatPrice(data.subtotal)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Lieferung:</td>
                  <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 14px;">${formatPrice(data.shipping)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-top: 2px solid #e5e7eb; color: #111827; font-size: 16px; font-weight: 700;">Gesamtsumme:</td>
                  <td style="padding: 8px 0; text-align: right; border-top: 2px solid #e5e7eb; color: #1e3a2e; font-size: 18px; font-weight: 700;">${formatPrice(data.total)}</td>
                </tr>
              </table>

              <!-- Order date -->
              <p style="margin: 24px 0 0; text-align: center; color: #9ca3af; font-size: 13px;">
                Bestellt am ${formatDate(data.createdAt)}
              </p>
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
          <tr>
            <td style="color: #9ca3af; font-size: 12px;">
              HelvetiaWood Admin-Benachrichtigung<br>
              Diese E-Mail wurde automatisch generiert.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

// Customer email template
function generateCustomerEmailHtml(data: OrderEmailData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
        <!-- Header -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: linear-gradient(135deg, #1e3a2e 0%, #2d5a3d 100%); padding: 32px;">
          <tr>
            <td style="text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">🎉 Vielen Dank für Ihre Bestellung!</h1>
              <p style="margin: 8px 0 0; color: #d1d5db; font-size: 16px;">Ihre Bestellnummer: <strong style="color: #fbbf24;">${data.orderNumber}</strong></p>
            </td>
          </tr>
        </table>

        <!-- Content -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 32px;">
          <tr>
            <td>
              <p style="margin: 0 0 24px; color: #374151; font-size: 16px; line-height: 1.6;">
                Liebe/r ${data.customerName.split(" ")[0]},<br><br>
                wir haben Ihre Bestellung erhalten und bearbeiten diese schnellstmöglich.
                Sie erhalten eine separate E-Mail, sobald Ihre Bestellung versandt wurde.
              </p>

              <!-- Order Items -->
              <h2 style="margin: 0 0 16px; font-size: 18px; color: #111827; border-bottom: 2px solid #1e3a2e; padding-bottom: 8px;">📦 Ihre Bestellung</h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; margin-bottom: 24px;">
                <tr style="background-color: #1e3a2e;">
                  <th style="padding: 12px 8px; text-align: left; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Produkt</th>
                  <th style="padding: 12px 8px; text-align: center; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Menge</th>
                  <th style="padding: 12px 8px; text-align: right; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Einzelpreis</th>
                  <th style="padding: 12px 8px; text-align: right; color: #ffffff; font-family: system-ui, sans-serif; font-weight: 600;">Gesamt</th>
                </tr>
                ${generateItemsHtml(data.items)}
              </table>

              <!-- Totals -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Zwischensumme:</td>
                  <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 14px;">${formatPrice(data.subtotal)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Lieferung:</td>
                  <td style="padding: 8px 0; text-align: right; color: #111827; font-size: 14px;">${data.shipping === 0 ? "Kostenlos" : formatPrice(data.shipping)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-top: 2px solid #e5e7eb; color: #111827; font-size: 16px; font-weight: 700;">Gesamtsumme (inkl. MwSt.):</td>
                  <td style="padding: 8px 0; text-align: right; border-top: 2px solid #e5e7eb; color: #1e3a2e; font-size: 18px; font-weight: 700;">${formatPrice(data.total)}</td>
                </tr>
              </table>

              <!-- Payment info -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px;">
                    <h3 style="margin: 0 0 12px; font-size: 16px; color: #92400e;">💳 Zahlungsart: ${getPaymentMethodLabel(data.paymentMethod)}</h3>
                    ${data.paymentMethod === "VORKASSE" ? `
                    <p style="margin: 0 0 12px; color: #92400e; font-size: 14px; line-height: 1.6;">
                      Bitte überweisen Sie den Betrag von <strong>${formatPrice(data.total)}</strong> auf unser Konto:<br><br>
                      <strong>HelvetiaWood GmbH</strong><br>
                      IBAN: CH93 0076 2012 3456 7890 1<br>
                      BIC: RAIFCH22<br>
                      Bank: Raiffeisen Schweiz<br><br>
                      <strong>Wichtig:</strong> Geben Sie als Verwendungszweck Ihre Bestellnummer <strong>${data.orderNumber}</strong> an.
                    </p>
                    <p style="margin: 0; color: #92400e; font-size: 13px;">
      Wir versenden Ihre Bestellung umgehend nach Zahlungseingang (in der Regel 1-2 Werktage).
    </p>
                    ` : `
                    <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                      Sie bezahlen bequem nach Erhalt der Ware per Rechnung. Die Rechnung liegt der Lieferung bei
                      und ist innerhalb von 14 Tagen fällig.
                    </p>
                    `}
                  </td>
                </tr>
              </table>

              <!-- Delivery address -->
              <h3 style="margin: 0 0 12px; font-size: 16px; color: #111827;">📍 Lieferadresse</h3>
              <address style="margin: 0 0 24px; color: #374151; font-size: 14px; line-height: 1.8; font-style: normal; background-color: #f9fafb; padding: 16px; border-radius: 8px;">
                <strong>${data.customerName}</strong><br>
                ${data.streetAddress}<br>
                ${data.plz} ${data.ort}<br>
                ${data.kanton}<br>
                ${data.customerPhone}<br>
                ${data.customerEmail}
              </address>

              <!-- Next steps -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                <tr>
                  <td>
                    <h3 style="margin: 0 0 12px; font-size: 16px; color: #166534;">📋 Was passiert als Nächstes?</h3>
                    <ul style="margin: 0; padding-left: 20px; color: #166534; font-size: 14px; line-height: 2;">
                      <li>Sie erhalten diese Bestellbestätigung per E-Mail</li>
                      <li>Wir prüfen Ihre Bestellung und bereiten den Versand vor</li>
                      ${data.paymentMethod === "VORKASSE" ? '<li>Bei Vorkasse: Versand nach Zahlungseingang (1-2 Werktage)</li>' : '<li>Bei Rechnung: Versand innerhalb von 1-2 Werktagen</li>'}
                      <li>Sie erhalten eine Versandbestätigung mit Sendungsverfolgung</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; text-align: center; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Bei Fragen: <a href="mailto:info@helvetiawood.ch" style="color: #1e3a2e; font-weight: 600;">info@helvetiawood.ch</a>
                oder telefonisch unter <a href="tel:+41767529493" style="color: #1e3a2e; font-weight: 600;">+41 76 752 94 93</a>
              </p>
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
          <tr>
            <td style="color: #9ca3af; font-size: 12px; line-height: 1.6;">
              HelvetiaWood · Ihr Schweizer Holz-Spezialist<br>
              <a href="https://helvetiawood.ch" style="color: #1e3a2e;">helvetiawood.ch</a> ·
              <a href="mailto:info@helvetiawood.ch" style="color: #1e3a2e;">info@helvetiawood.ch</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

// Send admin notification email
export async function sendAdminOrderEmail(data: OrderEmailData): Promise<{ success: boolean; error?: string }> {
  if (!resend) {
    console.warn("RESEND_API_KEY not configured - skipping admin email");
    return { success: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `🔔 Neue Bestellung ${data.orderNumber} - ${data.customerName}`,
      html: generateAdminEmailHtml(data),
    });

    if (result.error) {
      console.error("Resend admin email error:", result.error);
      return { success: false, error: result.error.message };
    }

    console.log(`Admin email sent for order ${data.orderNumber}:`, result.data?.id);
    return { success: true };
  } catch (error) {
    console.error("Failed to send admin email:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// Send customer confirmation email
export async function sendCustomerOrderEmail(data: OrderEmailData): Promise<{ success: boolean; error?: string }> {
  if (!resend) {
    console.warn("RESEND_API_KEY not configured - skipping customer email");
    return { success: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: data.customerEmail,
      subject: `✅ Ihre Bestellbestätigung ${data.orderNumber} | HelvetiaWood`,
      html: generateCustomerEmailHtml(data),
    });

    if (result.error) {
      console.error("Resend customer email error:", result.error);
      return { success: false, error: result.error.message };
    }

    console.log(`Customer email sent for order ${data.orderNumber}:`, result.data?.id);
    return { success: true };
  } catch (error) {
    console.error("Failed to send customer email:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// Send both emails (with individual error handling - don't fail order if email fails)
export async function sendOrderEmails(data: OrderEmailData): Promise<{
  admin: { success: boolean; error?: string };
  customer: { success: boolean; error?: string };
}> {
  const [adminResult, customerResult] = await Promise.allSettled([
    sendAdminOrderEmail(data),
    sendCustomerOrderEmail(data),
  ]);

  return {
    admin: adminResult.status === "fulfilled" ? adminResult.value : { success: false, error: adminResult.reason?.message },
    customer: customerResult.status === "fulfilled" ? customerResult.value : { success: false, error: customerResult.reason?.message },
  };
}