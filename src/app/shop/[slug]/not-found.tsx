// src/app/shop/[slug]/not-found.tsx
import Link from "next/link";
import styles from "./product.module.css";

export default function ProductNotFound() {
  return (
    <main className={styles.productPage} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center' }}>
      <div className={styles.productContainer}>
        <div style={{ padding: '4rem 2rem', maxWidth: '400px', margin: '0 auto' }}>
          <i className="fa-solid fa-box-open" style={{ fontSize: '4rem', color: '#9ca3af', marginBottom: '1.5rem' }} />
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#111827', marginBottom: '0.75rem' }}>
            Produkt nicht gefunden
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '2rem', lineHeight: 1.6 }}>
            Das gesuchte Produkt existiert nicht oder wurde entfernt.
            Möglicherweise hat sich die URL geändert oder das Produkt ist nicht mehr verfügbar.
          </p>
          <Link
            href="/boutique"
            className="btn-add-cart"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              backgroundColor: '#111827',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '14px 28px',
              fontSize: '1rem',
              fontWeight: '700',
              textDecoration: 'none',
              transition: 'background-color 0.2s ease',
            }}
          >
            <i className="fa-solid fa-arrow-left" />
            Zum Shop zurückkehren
          </Link>
        </div>
      </div>
    </main>
  );
}
