"use client";

import Image from "next/image";
import Link from "next/link";
import { productsData, Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

export default function Poele() {
  const { addToCart } = useCart();

  // Filtrer les poêles
  const poeleProducts = productsData.filter((p) => p.category === "Kaminofen");

  return (
    <section className="bestsellers-section">
      <div className="bestsellers-container">
        {/* En-tête */}
        <div className="bestsellers-header">
          <h2 className="bestsellers-title">Unsere besten Kaminöfen</h2>
          <p className="bestsellers-subtitle">
            Sorgfältig ausgewählt, geprüft und sofort lieferbar.
          </p>
          <div className="bestsellers-line"></div>
        </div>

        {/* Grille de produits */}
        <div className="products-grid">
          {poeleProducts.map((product: Product) => (
            <Link key={product.id} href={`/shop/${product.slug}`} className="product-card-link">
              <div className="product-card">
                {/* Image & Badge de réduction */}
                <div className="product-image-wrap">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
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
      </div>
    </section>
  );
}