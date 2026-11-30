"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, subtotal, clearCart } =
    useCart();

  const shippingCost = subtotal > 150 || cart.length === 0 ? 0 : 15.0;
  const grandTotal = subtotal + shippingCost;

  const formatPrice = (price: number) => `CHF ${price.toFixed(2).replace(".", ",")}`;

  return (
    <main className="cart-page">
      <div className="cart-container">
        <h1 className="cart-page-title">Mein Warenkorb</h1>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <i className="fa-solid fa-basket-shopping empty-icon"></i>
            <h2>Ihr Warenkorb ist leer</h2>
            <p>Entdecken Sie unsere Produkte und treffen Sie Ihre Auswahl.</p>
            <Link href="/boutique" className="btn-primary-cart">
              Zum Shop
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Liste des articles */}
            <div className="cart-items-section">
              <div className="cart-items-header">
                <span>Produkt</span>
                <span>Preis</span>
                <span>Menge</span>
                <span>Gesamt</span>
                <span></span>
              </div>

              {cart.map((item) => (
                <div key={item.productId} className="cart-item-row">
                  {/* Produit */}
                  <div className="cart-item-info">
                    <div className="cart-item-image">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                      />
                    </div>
                    <div>
                      <p className="cart-item-category">{item.category}</p>
                      <h4 className="cart-item-title">{item.name}</h4>
                    </div>
                  </div>

                  {/* Prix Unitaire */}
                  <div className="cart-item-price">
                    {formatPrice(item.price)}
                  </div>

                  {/* Quantité */}
                  <div className="cart-item-quantity">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  {/* Total Unitaire */}
                  <div className="cart-item-total">
                    {formatPrice(item.price * item.quantity)}
                  </div>

                  {/* Supprimer */}
                  <button
                    className="btn-remove"
                    onClick={() => removeFromCart(item.productId)}
                    aria-label="Löschen"
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              ))}

              <div className="cart-actions-bottom">
                <button className="btn-clear" onClick={clearCart}>
                  Warenkorb leeren
                </button>
                <Link href="/boutique" className="btn-continue">
                  <i className="fa-solid fa-arrow-left"></i> Weiter einkaufen
                </Link>
              </div>
            </div>

            {/* Récapitulatif Commande */}
            <div className="cart-summary-card">
              <h3>Bestellübersicht</h3>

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

              <Link href="/checkout" className="btn-checkout">
                Zur Kasse
                <i className="fa-solid fa-arrow-right"></i>
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
