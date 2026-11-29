"use client";

import Image from "next/image";
import Link from "next/link";
import { productsData, Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

export default function BestSellers() {
  const { addToCart } = useCart();

  // Bestseller: Produkte mit hoher Bewertung und vielen Reviews, oder mit Rabatt
  const bestsellers = productsData
    .filter((p) => (p.rating || 0) >= 4.5 || (p.discountPercent && p.discountPercent >= 20))
    .sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0))
    .slice(0, 8);

  return (
    <section className="bestsellers-section">
      <div className="bestsellers-container">
        {/* En-tête */}
        <div className="bestsellers-header">
          <h2 className="bestsellers-title">Bestseller</h2>
          <p className="bestsellers-subtitle">
            Sorgfältig ausgewählt, geprüft und sofort lieferbar.
          </p>
          <div className="bestsellers-line"></div>
        </div>

        {/* Grille de produits */}
        <div className="products-grid">
          {bestsellers.map((product: Product) => (
            <Link key={product.id} href={`/shop/${product.slug}`} className="product-card-link">
              <div className="product-card">
                {/* Image & Badge de réduction */}
                <div className="product-image-wrap">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className="product-image"
                  />
                  {product.discountPercent && (
                    <span className="badge-discount">-{product.discountPercent} %</span>
                  )}
                </div>

                {/* Détails du produit */}
                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3 className="product-title">{product.name}</h3>

                  {/* Avis */}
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
                      <span className="reviews-count">({product.reviewsCount})</span>
                    )}
                  </div>

                  {/* Prix */}
                  <div className="product-price-box">
                    {product.oldPrice && (
                      <span className="old-price">
                        CHF {product.oldPrice.toFixed(2).replace(".", ",")}
                      </span>
                    )}
                    <span className="current-price">
                      CHF {product.price.toFixed(2).replace(".", ",")}
                    </span>
                  </div>

                  {/* Bouton d'ajout au panier - n'ouvre pas la navigation */}
                  <button
                    className="btn-add-cart"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      addToCart({
                        id: product.id,
                        title: product.name,
                        category: product.category,
                        price: product.price,
                        oldPrice: product.oldPrice,
                        image: product.image,
                      });
                    }}
                  >
                    <i className="fa-solid fa-cart-shopping"></i>
                    In den Warenkorb
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bouton "Voir tout" en bas */}
        <div className="bestsellers-footer" style={{ textAlign: "center", marginTop: "40px" }}>
          <Link href="/shop" className="btn-view-all">
            Alle Produkte anzeigen <i className="fa-solid fa-arrow-right"></i>
          </Link>
        </div>
      </div>
    </section>
  );
}