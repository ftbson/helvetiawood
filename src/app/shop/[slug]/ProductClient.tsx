"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface ProductPageClientProps {
  product: Product;
}

export default function ProductPageClient({ product }: ProductPageClientProps) {
  const { addToCart } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  const maxQuantity = product.stock || 99;

  const handleAddToCart = (redirectToCart = false) => {
    addToCart({
      id: product.id,
      title: product.name,
      category: product.category,
      price: product.price,
      oldPrice: product.oldPrice,
      image: product.image,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);

    if (redirectToCart) {
      router.push("/panier");
    }
  };

  const formatPrice = (price: number) => `CHF ${price.toFixed(2).replace(".", ",")}`;

  return (
    <main className="product-page">
      <div className="product-container">
        {/* Fil d'Ariane */}
        <nav className="breadcrumb" aria-label="Fil d'Ariane">
          <Link href="/">Startseite</Link>
          <span className="separator" aria-hidden="true">/</span>
          <Link href="/shop">Shop</Link>
          <span className="separator" aria-hidden="true">/</span>
          <Link href={`/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
          <span className="separator" aria-hidden="true">/</span>
          <span className="current" aria-current="page">{product.name}</span>
        </nav>

        {/* Grille produit */}
        <div className="product-grid">
          {/* Colonne gauche : Image */}
          <div className="product-gallery">
            <div className="main-image-wrap">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="main-image"
              />
            </div>
            {product.discountPercent && (
              <div className="discount-badge">-{product.discountPercent} %</div>
            )}
          </div>

          {/* Colonne droite : Infos */}
          <div className="product-info-column">
            <span className="product-category">{product.category}</span>
            <h1 className="product-name">{product.name}</h1>

            {/* Note et avis */}
            {(product.rating || product.reviewsCount) && (
              <div className="product-rating">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <i
                      key={i}
                      className={`fa-solid fa-star ${
                        i < Math.floor(product.rating || 0) ? "active" : ""
                      }`}
                    ></i>
                  ))}
                </div>
                {product.reviewsCount !== undefined && (
                  <span className="reviews-count">({product.reviewsCount} Bewertungen)</span>
                )}
              </div>
            )}

            {/* Prix */}
            <div className="product-price">
              {product.oldPrice && (
                <span className="old-price">{formatPrice(product.oldPrice)}</span>
              )}
              <span className="current-price">{formatPrice(product.price)}</span>
              {product.oldPrice && product.discountPercent && (
                <span className="discount-percent">Sie sparen {formatPrice(product.oldPrice - product.price)} ({product.discountPercent} %)</span>
              )}
            </div>

            {/* Description courte */}
            <div className="product-short-desc">
              <p>{product.shortDescription}</p>
            </div>

            {/* Infos livraison */}
            <div className="delivery-info">
              <div className="delivery-item">
                <i className="fa-solid fa-truck-fast"></i>
                <span>Lieferung 24&ndash;72 h in der ganzen Schweiz</span>
              </div>
              <div className="delivery-item">
                <i className="fa-solid fa-leaf"></i>
                <span>{"Kammertrocken, Restfeuchte < 18 %"}</span>
              </div>
              <div className="delivery-item">
                <i className="fa-solid fa-shield-halved"></i>
                <span>Sichere Zahlung: Vorkasse / Rechnung</span>
              </div>
            </div>

            {/* Tableau des caractéristiques */}
            {product.specs.length > 0 && (
              <div className="product-specs">
                <h3>Produkteigenschaften</h3>
                <table>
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

            {/* Description longue */}
            {product.description && (
              <div className="product-long-desc">
                <h3>Details</h3>
                <div className="description-text">
                  {product.description.split("\n\n").map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Quantité et boutons d'action */}
            <div className="product-actions">
              <div className="quantity-selector">
                <label htmlFor="quantity">Menge:</label>
                <div className="quantity-input">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Menge verringern"
                    disabled={quantity <= 1}
                  >
                    <i className="fa-solid fa-minus"></i>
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
                    onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                    aria-label="Menge erhöhen"
                    disabled={quantity >= maxQuantity}
                  >
                    <i className="fa-solid fa-plus"></i>
                  </button>
                </div>
              </div>

              <div className="action-buttons">
                <button
                  className={`btn-add-cart ${addedToCart ? "added" : ""}`}
                  onClick={() => handleAddToCart(false)}
                  disabled={addedToCart}
                >
                  {addedToCart ? (
                    <>
                      <i className="fa-solid fa-check"></i> Hinzugefügt
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-cart-shopping"></i> In den Warenkorb
                    </>
                  )}
                </button>
                <button
                  className="btn-buy-now"
                  onClick={() => handleAddToCart(true)}
                >
                  <i className="fa-solid fa-bolt"></i> Jetzt bestellen
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Produits similaires */}
        <RelatedProducts currentSlug={product.slug} />
      </div>
    </main>
  );
}

// ========= Composant Produits Similaires =========
function RelatedProducts({ currentSlug }: { currentSlug: string }) {
  // This will be passed from the server component
  return null;
}