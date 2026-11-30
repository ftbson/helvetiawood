import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { orders, orderItems } from "@/lib/schema";
import { eq } from "drizzle-orm";

// ========= generateMetadata pour SEO =========
export async function generateMetadata({ params }: { params: Promise<{ orderNumber: string }> }): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `Bestellbestätigung ${orderNumber} | HelvetiaWood`,
    description: `Ihre Bestellung ${orderNumber} wurde erfolgreich aufgegeben. Vielen Dank für Ihren Einkauf bei HelvetiaWood.`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

// ========= Server Component pour récupérer la commande =========
async function getOrder(orderNumber: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, orderNumber))
    .limit(1);

  if (!order) return null;

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  return { ...order, items };
}

function formatPrice(price: string | number) {
  const num = typeof price === "string" ? parseFloat(price) : price;
  return `CHF ${num.toFixed(2).replace(".", ",")}`;
}

function formatDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    NEW: "Neu",
    CONFIRMED: "Bestätigt",
    PAID: "Bezahlt",
    SHIPPED: "Versandt",
    DELIVERED: "Geliefert",
    CANCELLED: "Storniert",
  };
  return labels[status] || status;
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    NEW: "status-new",
    CONFIRMED: "status-confirmed",
    PAID: "status-paid",
    SHIPPED: "status-shipped",
    DELIVERED: "status-delivered",
    CANCELLED: "status-cancelled",
  };
  return colors[status] || "status-new";
}

function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    VORKASSE: "Vorkasse (Banküberweisung)",
    RECHNUNG: "Kauf auf Rechnung",
  };
  return labels[method] || method;
}

// ========= Page Component =========
export default async function OrderConfirmationPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const order = await getOrder(orderNumber);

  if (!order) {
    notFound();
  }

  return (
    <main className="order-confirmation-page">
      <div className="order-container">
        {/* Success Header */}
        <div className="order-success-header">
          <div className="success-icon">
            <i className="fa-solid fa-check-circle"></i>
          </div>
          <h1>Vielen Dank für Ihre Bestellung!</h1>
          <p className="order-number">Bestellnummer: <strong>{order.orderNumber}</strong></p>
          <p className="order-date">Bestellt am {formatDate(order.createdAt)}</p>
        </div>

        {/* Status Badge */}
        <div className={`order-status ${getStatusColor(order.status)}`}>
          <i className="fa-solid fa-info-circle"></i>
          <span>Status: {getStatusLabel(order.status)}</span>
        </div>

        {/* Détails de la commande */}
        <div className="order-details-grid">
          {/* Colonne gauche: Articles */}
          <section className="order-items-section">
            <h2><i className="fa-solid fa-box"></i> Bestellte Artikel</h2>
            <div className="order-items-list">
              {order.items.map((item) => (
                <div key={item.id} className="order-item">
                  <div className="order-item-info">
                    <h3>{item.productName}</h3>
                    <p className="order-item-meta">
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <span className="order-item-total">{formatPrice(item.lineTotal)}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Colonne droite: Résumé + Adresse */}
          <aside className="order-summary-section">
            <div className="order-summary-card">
              <h2><i className="fa-solid fa-receipt"></i> Bestellübersicht</h2>
              <div className="summary-rows">
                <div className="summary-row">
                  <span>Zwischensumme</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Lieferung</span>
                  <span>{formatPrice(order.shipping)}</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-row total">
                  <span>Gesamtsumme (inkl. MwSt.)</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
              <p className="vat-notice">Alle Preise inkl. gesetzlicher MwSt.</p>
            </div>

            <div className="order-payment-card">
              <h3><i className="fa-solid fa-credit-card"></i> Zahlungsart</h3>
              <p className="payment-method">{getPaymentMethodLabel(order.paymentMethod)}</p>
              {order.paymentMethod === "VORKASSE" && (
                <div className="bank-details-notice">
                  <i className="fa-solid fa-building-columns"></i>
                  <p>
                    Unsere Bankverbindung finden Sie in der Bestätigungs-E-Mail.
                    Bitte überweisen Sie den Betrag von <strong>{formatPrice(order.total)}</strong>
                    mit der Bestellnummer <strong>{order.orderNumber}</strong> als Verwendungszweck.
                  </p>
                </div>
              )}
            </div>

            <div className="order-delivery-card">
              <h3><i className="fa-solid fa-truck-fast"></i> Lieferadresse</h3>
              <address>
                <p><strong>{order.customerName}</strong></p>
                <p>{order.streetAddress}</p>
                <p>{order.plz} {order.ort}</p>
                <p>{order.kanton}</p>
                <p>{order.phone}</p>
                <p>{order.email}</p>
              </address>
            </div>

            {order.note && (
              <div className="order-note-card">
                <h3><i className="fa-solid fa-note-sticky"></i> Bemerkung</h3>
                <p>{order.note}</p>
              </div>
            )}
          </aside>
        </div>

        {/* Next Steps */}
        <section className="order-next-steps">
          <h2>Was passiert als Nächstes?</h2>
          <div className="next-steps-grid">
            <div className="next-step">
              <div className="step-icon"><i className="fa-solid fa-envelope"></i></div>
              <h3>Bestätigungs-E-Mail</h3>
              <p>Sie erhalten in Kürze eine E-Mail mit allen Bestelldetails und der Rechnung.</p>
            </div>
            <div className="next-step">
              <div className="step-icon"><i className="fa-solid fa-truck"></i></div>
              <h3>Versand</h3>
              <p>Wir bereiten Ihre Lieferung vor. Bei Vorkasse versenden wir nach Zahlungseingang.</p>
            </div>
            <div className="next-step">
              <div className="step-icon"><i className="fa-solid fa-headset"></i></div>
              <h3>Kundenservice</h3>
              <p>Bei Fragen: <a href="mailto:info@helvetiawood.ch">info@helvetiawood.ch</a> oder +41 76 752 94 93</p>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="order-actions">
          <Link href="/boutique" className="btn-primary">
            <i className="fa-solid fa-arrow-left"></i> Weiter einkaufen
          </Link>
          <a href="mailto:info@helvetiawood.ch?subject=Frage zu Bestellung {order.orderNumber}&body=Sehr geehrtes HelvetiaWood-Team,%0D%0A%0D%0Aich habe eine Frage zu meiner Bestellung {order.orderNumber}...%0D%0A%0D%0AMit freundlichen Grüßen%0D%0A{order.customerName}" className="btn-secondary">
            <i className="fa-solid fa-envelope"></i> Support kontaktieren
          </a>
        </div>
      </div>
    </main>
  );
}
