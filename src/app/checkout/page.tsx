"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { z } from "zod";

// Schéma de validation Zod
const checkoutSchema = z.object({
  firstName: z.string().min(2, "Vorname muss mindestens 2 Zeichen haben"),
  lastName: z.string().min(2, "Nachname muss mindestens 2 Zeichen haben"),
  email: z.string().email("Ungültige E-Mail-Adresse"),
  phone: z.string().min(8, "Telefonnummer zu kurz"),
  streetAddress: z.string().min(5, "Adresse zu kurz"),
  plz: z.string().regex(/^\d{4}$/, "PLZ muss 4 Ziffern haben"),
  ort: z.string().min(2, "Ort muss mindestens 2 Zeichen haben"),
  kanton: z.string().min(1, "Bitte wählen Sie einen Kanton"),
  paymentMethod: z.enum(["VORKASSE", "RECHNUNG"]),
  acceptTerms: z.boolean().refine(v => v === true, "Sie müssen den AGB und der Datenschutzerklärung zustimmen"),
  // Honeypot field (should remain empty)
  website: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const kantone = [
  "Zürich", "Bern", "Luzern", "Uri", "Schwyz", "Obwalden", "Nidwalden",
  "Glarus", "Zug", "Fribourg", "Solothurn", "Basel-Stadt", "Basel-Landschaft",
  "Schaffhausen", "Appenzell Ausserrhoden", "Appenzell Innerrhoden", "St. Gallen",
  "Graubünden", "Aargau", "Thurgau", "Tessin", "Waadt", "Wallis", "Neuenburg",
  "Genf", "Jura",
];

const paymentMethods = [
  { value: "VORKASSE" as const, label: "Vorkasse (Banküberweisung)", description: "Sie überweisen den Betrag vorab, wir versenden nach Zahlungseingang." },
  { value: "RECHNUNG" as const, label: "Kauf auf Rechnung", description: "Sie bezahlen bequem nach Erhalt der Ware per Rechnung." },
];

export default function CheckoutPage() {
  const { cart, subtotal, clearCart } = useCart();
  const router = useRouter();

  const [formData, setFormData] = useState<CheckoutForm>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    streetAddress: "",
    plz: "",
    ort: "",
    kanton: "",
    paymentMethod: "VORKASSE",
    acceptTerms: false,
    website: "", // honeypot
  } as CheckoutForm);

  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutForm, string>>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const shippingCost = subtotal > 150 || cart.length === 0 ? 0 : 15.0;
  const grandTotal = subtotal + shippingCost;

  const formatPrice = (price: number) => `CHF ${price.toFixed(2).replace(".", ",")}`;

  const validateField = (name: keyof CheckoutForm, value: unknown) => {
    const fieldSchema = checkoutSchema.shape[name];
    if (fieldSchema) {
      const result = fieldSchema.safeParse(value);
      if (!result.success && result.error.issues.length > 0) {
        setErrors((prev) => ({ ...prev, [name]: result.error.issues[0].message }));
      } else {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[name];
          return next;
        });
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newValue = type === "checkbox" ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: newValue }));
    if (touched[name]) {
      validateField(name as keyof CheckoutForm, newValue);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newValue = type === "checkbox" ? checked : value;
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name as keyof CheckoutForm, newValue);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Honeypot check
    if (formData.website) {
      return; // Silent fail for bots
    }

    // Validate all fields
    const result = checkoutSchema.safeParse(formData);
    if (!result.success) {
      const newErrors: Partial<Record<keyof CheckoutForm, string>> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as keyof CheckoutForm] = err.message;
        }
      });
      setErrors(newErrors);
      const allTouched: Record<string, boolean> = {};
      Object.keys(formData).forEach((key) => {
        allTouched[key] = true;
      });
      setTouched(allTouched);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: formData,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Fehler beim Erstellen der Bestellung");
      }

      setOrderNumber(data.orderNumber);
      clearCart();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Wenn Bestellung erfolgreich, zur Bestätigungsseite weiterleiten
  if (orderNumber) {
    router.push(`/bestellung/${orderNumber}`);
    return null;
  }

  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <h1>Checkout</h1>
          <div className="empty-cart">
            <i className="fa-solid fa-basket-shopping"></i>
            <h2>Ihr Warenkorb ist leer</h2>
            <Link href="/boutique" className="btn-primary">
              Zum Shop
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <h1>Zur Kasse</h1>
          <p>Bitte füllen Sie alle Felder aus, um Ihre Bestellung abzuschließen.</p>
        </div>

        {submitError && (
          <div className="submit-error" role="alert">
            <i className="fa-solid fa-triangle-exclamation"></i>
            {submitError}
          </div>
        )}

        <div className="checkout-grid">
          {/* Formular links */}
          <div className="checkout-form-section">
            <form onSubmit={handleSubmit} className="checkout-form" noValidate>
              <div className="form-section">
                <h3><i className="fa-solid fa-user"></i> Persönliche Daten</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName">Vorname *</label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      aria-invalid={!!errors.firstName}
                      aria-describedby={errors.firstName ? "firstName-error" : undefined}
                    />
                    {errors.firstName && <p id="firstName-error" className="field-error">{errors.firstName}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="lastName">Nachname *</label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      aria-invalid={!!errors.lastName}
                      aria-describedby={errors.lastName ? "lastName-error" : undefined}
                    />
                    {errors.lastName && <p id="lastName-error" className="field-error">{errors.lastName}</p>}
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">E-Mail *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                    />
                    {errors.email && <p id="email-error" className="field-error">{errors.email}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">Telefon / WhatsApp *</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      placeholder="+41 79 123 45 67"
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "phone-error" : undefined}
                    />
                    {errors.phone && <p id="phone-error" className="field-error">{errors.phone}</p>}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3><i className="fa-solid fa-location-dot"></i> Lieferadresse</h3>
                <div className="form-group">
                  <label htmlFor="streetAddress">Straße & Hausnummer *</label>
                  <input
                    type="text"
                    id="streetAddress"
                    name="streetAddress"
                    value={formData.streetAddress}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    placeholder="Musterstraße 12"
                    aria-invalid={!!errors.streetAddress}
                    aria-describedby={errors.streetAddress ? "streetAddress-error" : undefined}
                  />
                  {errors.streetAddress && <p id="streetAddress-error" className="field-error">{errors.streetAddress}</p>}
                </div>
                <div className="form-row-three">
                  <div className="form-group">
                    <label htmlFor="plz">PLZ *</label>
                    <input
                      type="text"
                      id="plz"
                      name="plz"
                      value={formData.plz}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      maxLength={4}
                      placeholder="8000"
                      aria-invalid={!!errors.plz}
                      aria-describedby={errors.plz ? "plz-error" : undefined}
                    />
                    {errors.plz && <p id="plz-error" className="field-error">{errors.plz}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="ort">Ort *</label>
                    <input
                      type="text"
                      id="ort"
                      name="ort"
                      value={formData.ort}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      placeholder="Zürich"
                      aria-invalid={!!errors.ort}
                      aria-describedby={errors.ort ? "ort-error" : undefined}
                    />
                    {errors.ort && <p id="ort-error" className="field-error">{errors.ort}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="kanton">Kanton *</label>
                    <select
                      id="kanton"
                      name="kanton"
                      value={formData.kanton}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      aria-invalid={!!errors.kanton}
                      aria-describedby={errors.kanton ? "kanton-error" : undefined}
                    >
                      <option value="">Bitte wählen</option>
                      {kantone.map((k) => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                    {errors.kanton && <p id="kanton-error" className="field-error">{errors.kanton}</p>}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3><i className="fa-solid fa-credit-card"></i> Zahlungsart</h3>
                <div className="payment-options">
                  {paymentMethods.map((method) => (
                    <label key={method.value} className={`payment-option ${formData.paymentMethod === method.value ? "selected" : ""}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={formData.paymentMethod === method.value}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <div className="payment-option-content">
                        <strong>{method.label}</strong>
                        <span>{method.description}</span>
                      </div>
                    </label>
                  ))}
                </div>
                {errors.paymentMethod && <p className="field-error">{errors.paymentMethod}</p>}
              </div>

              <div className="form-section terms-section">
                <div className="form-group checkbox-group">
                  <input
                    type="checkbox"
                    id="acceptTerms"
                    name="acceptTerms"
                    checked={formData.acceptTerms}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                  />
                  <label htmlFor="acceptTerms">
                    Ich habe die <a href="/agb" target="_blank" rel="noopener noreferrer">Allgemeinen Geschäftsbedingungen (AGB)</a>
                    und die <a href="/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutzerklärung</a>
                    gelesen und stimme diesen zu. *
                  </label>
                </div>
                {errors.acceptTerms && <p className="field-error">{errors.acceptTerms}</p>}
              </div>

              {/* Honeypot field */}
              <input type="text" name="website" value={formData.website} onChange={handleChange} style={{ display: "none" }} tabIndex={-1} autoComplete="off" />

              <button type="submit" className="btn-submit-order" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i> Wird verarbeitet...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-lock"></i> Kostenpflichtig bestellen
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Bestellzusammenfassung rechts */}
          <div className="checkout-summary-section">
            <div className="checkout-summary-card">
              <h3>Bestellübersicht</h3>
              <div className="summary-items">
                {cart.map((item) => (
                  <div key={item.productId} className="summary-item">
                    <div className="summary-item-info">
                      <span className="summary-item-name">{item.name}</span>
                      <span className="summary-item-quantity">× {item.quantity}</span>
                    </div>
                    <span className="summary-item-price">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row">
                <span>Zwischensumme</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Lieferung</span>
                <span>{shippingCost === 0 ? "Kostenlos" : formatPrice(shippingCost)}</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row total">
                <span>Gesamtsumme (inkl. MwSt.)</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
              <p className="vat-notice">Alle Preise inkl. gesetzlicher MwSt. Versandkostenfrei ab CHF 150.–</p>
            </div>

            <div className="secure-checkout-notice">
              <i className="fa-solid fa-shield-halved"></i>
              <span>Sichere Bestellung · SSL-verschlüsselt · Keine Speicherung von Zahlungsdaten</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
