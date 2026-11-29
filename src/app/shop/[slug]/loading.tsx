// src/app/shop/[slug]/loading.tsx
import styles from "./product.module.css";

export default function ProductPageLoading() {
  return (
    <main className={styles.productPage}>
      <div className={styles.productContainer}>
        {/* Breadcrumb skeleton */}
        <nav className={styles.breadcrumb} aria-label="Fil d'Ariane">
          <div className={styles.skeletonText} style={{ width: '60px' }} />
          <span className={styles.separator} aria-hidden="true">/</span>
          <div className={styles.skeletonText} style={{ width: '40px' }} />
          <span className={styles.separator} aria-hidden="true">/</span>
          <div className={styles.skeletonText} style={{ width: '80px' }} />
          <span className={styles.separator} aria-hidden="true">/</span>
          <div className={styles.skeletonText} style={{ width: '150px' }} />
        </nav>

        {/* Product Grid skeleton */}
        <div className={styles.productGrid}>
          {/* Image skeleton */}
          <div className={styles.productGallery}>
            <div className={styles.mainImageWrap}>
              <div className={styles.skeletonImage} />
            </div>
          </div>

          {/* Info skeleton */}
          <div className={styles.productInfoColumn}>
            <div className={styles.skeletonText} style={{ width: '100px' }} />
            <div className={styles.skeletonText} style={{ width: '70%' }} />
            <div className={styles.skeletonText} style={{ width: '150px' }} />
            <div className={styles.skeletonText} style={{ width: '120px' }} />
            <div className={styles.productShortDesc}>
              <div className={styles.skeletonText} style={{ width: '100%' }} />
              <div className={styles.skeletonText} style={{ width: '80%' }} />
            </div>
            <div className={styles.deliveryInfo}>
              <div className={styles.skeletonText} style={{ width: '200px' }} />
              <div className={styles.skeletonText} style={{ width: '180px' }} />
              <div className={styles.skeletonText} style={{ width: '180px' }} />
            </div>
            <div className={styles.productSpecs}>
              <div className={styles.skeletonText} style={{ width: '150px' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
            </div>
            <div className={styles.productLongDesc}>
              <div className={styles.skeletonText} style={{ width: '150px' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
            </div>
            <div className={styles.deliveryPayment}>
              <div className={styles.skeletonText} style={{ width: '150px' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
              <div className={styles.skeletonText} style={{ width: '100%' }} />
            </div>
            <div className={styles.productActions}>
              <div className={styles.quantitySelector}>
                <div className={styles.skeletonText} style={{ width: '60px' }} />
                <div className={styles.skeletonText} style={{ width: '120px', height: '52px', borderRadius: '10px' }} />
              </div>
              <div className={styles.actionButtons}>
                <div className={styles.skeletonText} style={{ width: '100%', height: '52px', borderRadius: '10px' }} />
                <div className={styles.skeletonText} style={{ width: '100%', height: '52px', borderRadius: '10px' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Related products skeleton */}
        <section className={styles.relatedProducts} aria-labelledby="related-title">
          <div className="product-container">
            <div className={styles.skeletonText} style={{ width: '180px' }} />
            <div className={styles.skeletonText} style={{ width: '300px' }} />
            <div className={styles.relatedLine} />
            <div className={styles.relatedGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="product-card">
                  <div className="product-image-wrap">
                    <div className={styles.skeletonImage} />
                  </div>
                  <div className="product-info">
                    <div className={styles.skeletonText} style={{ width: '80px' }} />
                    <div className={styles.skeletonText} style={{ width: '100%' }} />
                    <div className={styles.skeletonText} style={{ width: '100px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}