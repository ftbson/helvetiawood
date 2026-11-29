import { notFound } from "next/navigation";
import { Metadata } from "next";
import { productsData, getProductBySlug, getRelatedProducts, Product } from "@/data/products";
import ProductClient from "./ProductClient";
import styles from "./product.module.css";

// ========= generateStaticParams pour SSG =========
export async function generateStaticParams() {
  return productsData.map((product) => ({
    slug: product.slug,
  }));
}

// ========= generateMetadata pour SEO =========
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return {
      title: "Produkt nicht gefunden | HelvetiaWood",
    };
  }

  const title = `${product.name} | HelvetiaWood`;
  const description = product.shortDescription
    ? `${product.shortDescription}. ${product.description?.split("\n")[0] || ""}`.substring(0, 160)
    : `Kaufen Sie ${product.name} bei HelvetiaWood. Schweizer Qualität, Lieferung in 24-72h in der ganzen Schweiz.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://helvetiawood.ch/shop/${slug}`,
      siteName: "HelvetiaWood",
      images: [
        {
          url: `https://helvetiawood.ch${product.image}`,
          width: 800,
          height: 600,
          alt: product.name,
        },
      ],
      locale: "de_CH",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`https://helvetiawood.ch${product.image}`],
    },
    alternates: {
      canonical: `/shop/${slug}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

// ========= JSON-LD Structured Data =========
function ProductJsonLd({ product }: { product: Product }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: `https://helvetiawood.ch${product.image}`,
    brand: {
      "@type": "Brand",
      name: "HelvetiaWood",
    },
    offers: {
      "@type": "Offer",
      url: `https://helvetiawood.ch/shop/${product.slug}`,
      priceCurrency: "CHF",
      price: product.price.toFixed(2),
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: "HelvetiaWood",
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// ========= Composant Produits Similaires (Server Component) =========
function RelatedProducts({ currentSlug }: { currentSlug: string }) {
  const related = getRelatedProducts(currentSlug, 4);

  if (related.length === 0) return null;

  return (
    <section className={styles.relatedProducts} aria-labelledby="related-title">
      <div className="product-container">
        <h2 id="related-title" className={styles.relatedTitle}>
          Ähnliche Produkte
        </h2>
        <p className={styles.relatedSubtitle}>
          Weitere Produkte, die Ihnen gefallen könnten
        </p>
        <div className={styles.relatedLine} />
        <div className={styles.relatedGrid}>
          {related.map((product) => (
            <a key={product.id} href={`/shop/${product.slug}`} className="product-card-link">
              <div className="product-card">
                <div className="product-image-wrap">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="product-image"
                    loading="lazy"
                  />
                  {product.discountPercent && (
                    <span className="badge-discount">-{product.discountPercent} %</span>
                  )}
                </div>
                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3 className="product-title">{product.name}</h3>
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
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ========= Server Component Wrapper =========
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <>
      <ProductJsonLd product={product} />
      <ProductClient product={product} />
      <RelatedProducts currentSlug={product.slug} />
    </>
  );
}