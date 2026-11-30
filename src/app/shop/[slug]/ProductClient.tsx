"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import styles from "./product.module.css";

interface ProductPageClientProps {
  product: Product;
}

export default function ProductPageClient({ product }: ProductPageClientProps) {
  const { addToCart } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const maxQuantity = product.stock || 99;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleAddToCart = (redirectToCart = false) => {
    addToCart(product.id);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);

    if (redirectToCart) {
      router.push("/panier");
    }
  };

  const formatPrice = (price: number) => `CHF ${price.toFixed(2).replace(".", ",")}`;

  const renderStars = (rating: number | undefined) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    const hasHalf = (rating || 0) % 1 >= 0.5;
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<i key={i} className="fa-solid fa-star active" />);
      } else if (i === fullStars && hasHalf) {
        stars.push(<i key={i} className="fa-solid fa-star-half-stroke active" />);
      } else {
        stars.push(<i key={i} className="fa-regular fa-star" />);
      }
    }
    return stars;
  };

  return (
    <main className={styles.productPage}>
      <div className={styles.productContainer}>
        {/* Fil d'Ariane */}
        <nav className={styles.breadcrumb} aria-label="Fil d'Ariane">
          <Link href="/">Startseite</Link>
          <span className={styles.separator} aria-hidden="true">/</span>
          <Link href="/shop">Shop</Link>
          <span className={styles.separator} aria-hidden="true">/</span>
          <Link href={`/boutique?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
          <span className={styles.separator} aria-hidden="true">/</span>
          <span className={styles.current} aria-current="page">{product.name}</span>
        </nav>

        {/* Grille produit - 2 colonnes desktop */}
        <div className={styles.productGrid}>
          {/* Colonne gauche : Image */}
          <div className={styles.productGallery}>
            <div className={styles.mainImageWrap}>
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className={styles.mainImage}
              />
            </div>
            {product.discountPercent && (
              <div className={styles.discountBadge}>-{product.discountPercent} %</div>
            )}
          </div>

          {/* Colonne droite : Infos */}
          <div className={styles.productInfoColumn}>
            <span className={styles.productCategory}>{product.category}</span>
            <h1 className={styles.productName}>{product.name}</h1>

            {/* Note et avis */}
            {(product.rating || product.reviewsCount) && (
              <div className={styles.productRating}>
                <div className={styles.stars}>{renderStars(product.rating)}</div>
                {product.reviewsCount !== undefined && (
                  <span className={styles.reviewsCount}>({product.reviewsCount} Bewertungen)</span>
                )}
              </div>
            )}

            {/* Prix */}
            <div className={styles.productPrice}>
              {product.oldPrice && (
                <span className={styles.oldPrice}>{formatPrice(product.oldPrice)}</span>
              )}
              <span className={styles.currentPrice}>{formatPrice(product.price)}</span>
              {product.oldPrice && product.discountPercent && (
                <span className={styles.discountPercent}>
                  Sie sparen {formatPrice(product.oldPrice - product.price)} ({product.discountPercent} %)
                </span>
              )}
            </div>

            {/* Description courte */}
            <div className={styles.productShortDesc}>
              <p>{product.shortDescription}</p>
            </div>

            {/* Infos livraison */}
            <div className={styles.deliveryInfo}>
              <div className={styles.deliveryItem}>
                <i className="fa-solid fa-truck-fast" />
                <span>Lieferung 24–72 h in der ganzen Schweiz</span>
              </div>
              <div className={styles.deliveryItem}>
                <i className="fa-solid fa-leaf" />
                <span>{'Kammertrocken, Restfeuchte < 18 %'}</span>
              </div>
              <div className={styles.deliveryItem}>
                <i className="fa-solid fa-shield-halved" />
                <span>Sichere Zahlung: Vorkasse / Rechnung</span>
              </div>
            </div>

            {/* Tableau des caractéristiques */}
            {product.specs.length > 0 && (
              <div className={styles.productSpecs}>
                <h3>Produkteigenschaften</h3>
                <table className={styles.specsTable}>
                  <tbody>
                    {product.specs.map((spec, i) => (
                      <tr key={i}>
                        <td>{spec.key}</td>
                        <td>{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Description longue - VISIBLE PAR DÉFAUT */}
            <div className={styles.productLongDesc}>
              <h3>Produktbeschreibung</h3>
              <div className={styles.descriptionText}>
                {(product.description || product.shortDescription || `${product.name} – ${product.category}. Hochwertiges Produkt von HelvetiaWood.`).split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            {/* Lieferung & Zahlung */}
            <div className={styles.deliveryPayment}>
              <h3><i className="fa-solid fa-truck-fast" /> Lieferung & Zahlung</h3>
              <div className={styles.deliveryPaymentGrid}>
                <div className={styles.deliveryPaymentItem}>
                  <i className="fa-solid fa-truck-fast" />
                  <div>
                    <strong>Kostenlose Lieferung</strong> in der ganzen Schweiz (24–72 h)
                  </div>
                </div>
                <div className={styles.deliveryPaymentItem}>
                  <i className="fa-solid fa-credit-card" />
                  <div>
                    <strong>Zahlungsarten:</strong> Vorkasse, Kauf auf Rechnung
                  </div>
                </div>
                <div className={styles.deliveryPaymentItem}>
                  <i className="fa-solid fa-rotate-left" />
                  <div>
                    <strong>Rückgabe:</strong> 14 Tage Widerrufsrecht
                  </div>
                </div>
                <div className={styles.deliveryPaymentItem}>
                  <i className="fa-solid fa-headset" />
                  <div>
                    <strong>Support:</strong> Mo–Sa 8–18 Uhr, +41 76 752 94 93
                  </div>
                </div>
              </div>
            </div>

            {/* Quantité et boutons d'action */}
            <div className={styles.productActions}>
              <div className={styles.quantitySelector}>
                <label htmlFor="quantity" className={styles.quantityLabel}>Menge:</label>
                <div className={styles.quantityInput}>
                  <button
                    type="button"
                    className={styles.quantityBtn}
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Menge verringern"
                    disabled={quantity <= 1}
                  >
                    <i className="fa-solid fa-minus" />
                  </button>
                  <input
                    type="number"
                    id="quantity"
                    value={quantity}
                    onChange={(e) => {
                      const val = Math.min(maxQuantity, Math.max(1, parseInt(e.target.value) || 1));
                      setQuantity(val);
                    }}
                    min={1}
                    max={maxQuantity}
                    aria-label="Menge"
                  />
                  <button
                    type="button"
                    className={styles.quantityBtn}
                    onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                    aria-label="Menge erhöhen"
                    disabled={quantity >= maxQuantity}
                  >
                    <i className="fa-solid fa-plus" />
                  </button>
                </div>
              </div>

              <div className={styles.actionButtons}>
                <button
                  className={`${styles.btnAddCart} ${addedToCart ? styles.added : ""}`}
                  onClick={() => handleAddToCart(false)}
                  disabled={addedToCart}
                >
                  {addedToCart ? (
                    <>
                      <i className="fa-solid fa-check" /> Hinzugefügt
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-cart-shopping" /> In den Warenkorb
                    </>
                  )}
                </button>
                <button
                  className={styles.btnBuyNow}
                  onClick={() => handleAddToCart(true)}
                >
                  <i className="fa-solid fa-bolt" /> Jetzt bestellen
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Sticky Bar */}
        <div className={styles.mobileStickyBar} aria-hidden={!isMobile}>
          <div className={styles.mobileStickyBarContent}>
            <span className={styles.mobilePrice}>{formatPrice(product.price * quantity)}</span>
            <button
              className={`${styles.btnAddCart} ${addedToCart ? styles.added : ""}`}
              onClick={() => handleAddToCart(false)}
              disabled={addedToCart}
              style={{ width: "auto", minWidth: "180px" }}
            >
              {addedToCart ? (
                <>
                  <i className="fa-solid fa-check" /> Hinzugefügt
                </>
              ) : (
                <>
                  <i className="fa-solid fa-cart-shopping" /> In den Warenkorb
                </>
              )}
            </button>
          </div>
        </div>

        {/* Produits similaires - Passé depuis le serveur */}
      </div>
    </main>
  );
}
