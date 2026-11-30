"use client";

import Link from "next/link";
import { productsData } from "@/data/products";

interface CategoryItem {
  id: string;
  title: string;
  icon: string;
  image: string;
  isLarge?: boolean;
  count: number;
}

// Générer les catégories depuis les données produits
function getCategories(): CategoryItem[] {
  const categoryMap = new Map<string, { count: number; products: typeof productsData }>();

  productsData.forEach((p) => {
    const cat = p.category;
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, { count: 0, products: [] });
    }
    const entry = categoryMap.get(cat)!;
    entry.count++;
    entry.products.push(p);
  });

  // Mapping icônes par catégorie
  const iconMap: Record<string, string> = {
    "Esche – Brennholz": "fa-fire",
    "Buche – Brennholz": "fa-fire",
    "Hainbuche – Brennholz": "fa-fire",
    "Birke – Brennholz": "fa-fire",
    "Brennholz": "fa-fire",
    "Holzpellets": "fa-seedling",
    "Holzbriketts": "fa-cubes",
    "Kaminofen": "fa-fire-burner",
    "Anzünder": "fa-match",
  };

  // Mapping images par catégorie (utiliser les images existantes)
  const imageMap: Record<string, string> = {
    "Esche – Brennholz": "/img/cat-bois.jpg",
    "Buche – Brennholz": "/img/cat-bois.jpg",
    "Hainbuche – Brennholz": "/img/cat-bois.jpg",
    "Birke – Brennholz": "/img/cat-bois.jpg",
    "Brennholz": "/img/cat-bois.jpg",
    "Holzpellets": "/img/cat-granules.jpg",
    "Holzbriketts": "/img/cat-briquettes.jpg",
    "Kaminofen": "/img/cat-fours.jpg",
    "Anzünder": "/img/cat-bois.jpg",
  };

  // Priorité d'affichage
  const priority: Record<string, number> = {
    "Brennholz": 1,
    "Esche – Brennholz": 2,
    "Buche – Brennholz": 3,
    "Hainbuche – Brennholz": 4,
    "Birke – Brennholz": 5,
    "Holzpellets": 6,
    "Holzbriketts": 7,
    "Kaminofen": 8,
    "Anzünder": 9,
  };

  return Array.from(categoryMap.entries())
    .map(([title, { count }]) => ({
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      title,
      icon: iconMap[title] || "fa-box",
      image: imageMap[title] || "/img/cat-bois.jpg",
      count,
      isLarge: title === "Brennholz" || title === "Esche – Brennholz",
    }))
    .sort((a, b) => (priority[a.title] || 99) - (priority[b.title] || 99));
}

const categories = getCategories();

export default function Categories() {
  return (
    <section className="categories-section" id="categories">
      <div className="categories-container">
        {/* En-tête de section */}
        <div className="categories-header">
          <h2 className="categories-title">Unsere Kategorien</h2>
          <p className="categories-subtitle">
            Alles für ein gemütliches Zuhause – in Schweizer Qualität.
          </p>
          <div className="categories-line"></div>
        </div>

        {/* Grille des catégories */}
        <div className="categories-grid">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/boutique?category=${encodeURIComponent(cat.title)}`}
              className={`category-card ${cat.isLarge ? "large-card" : ""}`}
              style={{ backgroundImage: `url(${cat.image})` }}
            >
              <div className="card-overlay"></div>

              <div className="card-content">
                <div className="card-icon-badge">
                  <i className={`fa-solid ${cat.icon}`}></i>
                </div>
                <h3 className="card-title">{cat.title}</h3>
                <span className="card-count">{cat.count} Produkt{cat.count !== 1 ? "e" : ""}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="categories-footer">
          <Link href="/categorie" className="btn-view-all">Alle Kategorien ansehen <i className="fa-solid fa-arrow-right"></i></Link>
        </div>
      </div>
    </section>
  );
}
