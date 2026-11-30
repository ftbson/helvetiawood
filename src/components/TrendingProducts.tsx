"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { productsData } from "@/data/products";
import { useCart } from "@/context/CartContext";

const products = [...productsData]
  .sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0))
  .slice(0, 12);

export default function TrendingProducts() {
  const { addToCart } = useCart();
  const [page, setPage] = useState(0);
  const pageSize = 6;
  const pageCount = Math.ceil(products.length / pageSize);
  const visibleProducts = products.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <section className="trending-section">
      <div className="trending-container">
        <div className="trending-heading">
          <span className="trending-eyebrow">Unsere Auswahl</span>
          <h2>Die Derzeit Gefragtesten Produkte</h2>
          <p>Entdecken Sie, was unsere Kundinnen und Kunden gerade besonders schätzen.</p>
        </div>

        <div className="trending-products-grid">
          {visibleProducts.map((product) => (
            <article key={product.id} className="trending-product-card">
              <Link href={`/shop/${product.slug}`} className="trending-product-image" aria-label={`${product.name} ansehen`}>
                <Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 40vw, 140px" className="product-image" />
                {product.discountPercent && <span className="badge-discount">-{product.discountPercent}%</span>}
              </Link>

              <div className="trending-product-info">
                <Link href={`/shop/${product.slug}`} className="trending-product-name">{product.name}</Link>
                <div className="product-rating">
                  <div className="stars" aria-label={`${product.rating || 0} von 5 Sternen`}>
                    {[...Array(5)].map((_, i) => <i key={i} className={`fa-solid fa-star ${i < Math.floor(product.rating || 0) ? "active" : ""}`}></i>)}
                  </div>
                  <span className="reviews-count">{product.reviewsCount || 0}</span>
                </div>
                <div className="trending-product-prices">
                  {product.oldPrice && <span className="old-price">CHF {product.oldPrice.toFixed(2).replace(".", ",")}</span>}
                  <span className="current-price">CHF {product.price.toFixed(2).replace(".", ",")}</span>
                </div>
                <button className="trending-cart-button" onClick={() => addToCart(product.id)} aria-label={`In den Warenkorb: ${product.name}`}>
                  <i className="fa-solid fa-cart-shopping"></i>
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="trending-carousel-controls" aria-label="Produkte durchblättern">
          <button onClick={() => setPage((current) => (current - 1 + pageCount) % pageCount)} aria-label="Vorherige Produkte">
            <i className="fa-solid fa-chevron-left"></i>
          </button>
          <span>{page + 1} / {pageCount}</span>
          <button onClick={() => setPage((current) => (current + 1) % pageCount)} aria-label="Weitere Produkte">
            <i className="fa-solid fa-chevron-right"></i>
          </button>
        </div>

        <div className="trending-footer">
          <Link href="/boutique" className="btn-view-all">Alle Produkte ansehen <i className="fa-solid fa-arrow-right"></i></Link>
        </div>
      </div>
    </section>
  );
}
