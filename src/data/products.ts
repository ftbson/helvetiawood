export interface ProductSpec {
  key: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  image: string;
  shortDescription: string;
  description?: string;
  specs: ProductSpec[];
  stock?: number;
  unit: string;
  rating?: number;
  reviewsCount?: number;
}

// Helper pour générer un slug à partir du nom
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Helper pour calculer le pourcentage de remise
function calcDiscountPercent(price: number, oldPrice?: number): number | undefined {
  if (!oldPrice || oldPrice <= price) return undefined;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

// Extraction des specs depuis le nom du produit
function extractSpecs(name: string, category: string): ProductSpec[] {
  const specs: ProductSpec[] = [];
  const lowerName = name.toLowerCase();

  // Longueur des bûches
  const lengthMatch = name.match(/(\d+)\s*cm/i);
  if (lengthMatch) {
    specs.push({ key: "Scheitlänge", value: `${lengthMatch[1]} cm` });
  }

  // Poids / Volume
  const weightMatch = name.match(/(\d+(?:[.,]\d+)?)\s*(kg|m³)/i);
  if (weightMatch) {
    specs.push({ key: weightMatch[2].toLowerCase() === "m³" ? "Volumen" : "Gewicht", value: `${weightMatch[1].replace(",", ".")} ${weightMatch[2]}` });
  }

  // Nombre de sacs
  const sackMatch = name.match(/(\d+)\s*S[äa]cke/i);
  if (sackMatch) {
    specs.push({ key: "Anzahl Säcke", value: sackMatch[1] });
  }

  // Puissance (kW) pour poêles
  const kwMatch = name.match(/(\d+(?:[.,]\d+)?)\s*kW/i);
  if (kwMatch) {
    specs.push({ key: "Nennwärmeleistung", value: `${kwMatch[1].replace(",", ".")} kW` });
  }

  // Marque
  const brands = ["DEVILLE", "INTERSTOVES", "LAB", "BUTAGAZ", "ECOBIO", "HELIOS", "POLMEIER", "UCKERMARK", "GREEN ENERGY", "BIOENERGIE"];
  for (const brand of brands) {
    if (lowerName.includes(brand.toLowerCase())) {
      specs.push({ key: "Marke", value: brand });
      break;
    }
  }

  // Essence de bois
  const woods = ["Esche", "Eiche", "Buche", "Hainbuche", "Birke", "Laubholz", "Hartholz", "Buchenholz", "Eschenholz", "Eichenholz", "Hainbuchenholz", "Birkenholz"];
  for (const wood of woods) {
    if (lowerName.includes(wood.toLowerCase())) {
      specs.push({ key: "Holzart", value: wood });
      break;
    }
  }

  // Type de produit
  if (category === "Holzpellets") {
    specs.push({ key: "Produktart", value: "Holzpellets (ENplus A1)" });
    if (!specs.find(s => s.key === "Verpackung")) {
      specs.push({ key: "Verpackung", value: "Säcke à 15 kg auf Palette" });
    }
  } else if (category === "Holzbriketts") {
    specs.push({ key: "Produktart", value: "Holzbriketts (RUF / Pini-Kay)" });
    if (!specs.find(s => s.key === "Verpackung")) {
      specs.push({ key: "Verpackung", value: "Palette 960 kg" });
    }
  } else if (category.includes("Brennholz") || category === "Brennholz" || category.includes("– Brennholz")) {
    specs.push({ key: "Produktart", value: "Kaminofenfertiges Brennholz" });
    specs.push({ key: "Trocknung", value: "Kammertrocken (Restfeuchte < 18 %)" });
  } else if (category === "Kaminofen") {
    specs.push({ key: "Produktart", value: "Kaminofen" });
    specs.push({ key: "Brennstoff", value: "Holz" });
  } else if (category === "Anzünder") {
    specs.push({ key: "Produktart", value: "Kaminanzünder" });
    specs.push({ key: "Material", value: "100 % natürliche Holzwolle" });
  }

  // Infos générales déductibles du site
  if (category !== "Kaminofen" && category !== "Anzünder") {
    if (!specs.find(s => s.key === "Lieferung")) {
      specs.push({ key: "Lieferung", value: "24–72 h in der ganzen Schweiz, frei Bordsteinkante" });
    }
    if (!specs.find(s => s.key === "Qualität")) {
      specs.push({ key: "Qualität", value: "Schweizer Holz, nachhaltig bewirtschaftet, ofenfertig" });
    }
  }

  return specs;
}

// Description courte générée
function generateShortDescription(name: string, category: string, specs: ProductSpec[]): string {
  const parts: string[] = [];

  if (category === "Holzpellets") {
    parts.push("Premium Holzpellets ENplus A1");
  } else if (category === "Holzbriketts") {
    parts.push("Hochwertige Holzbriketts");
  } else if (category.includes("Brennholz") || category === "Brennholz") {
    parts.push("Kammertrockenes Brennholz, sofort ofenfertig");
  } else if (category === "Kaminofen") {
    parts.push("Leistungsstarker Kaminofen");
  } else if (category === "Anzünder") {
    parts.push("Natürliche Anzünder aus Holzwolle");
  }

  const woodSpec = specs.find(s => s.key === "Holzart");
  if (woodSpec) parts.push(woodSpec.value);

  const lengthSpec = specs.find(s => s.key === "Scheitlänge");
  if (lengthSpec) parts.push(lengthSpec.value);

  return parts.join(" – ");
}

// Description longue (optionnelle, à compléter manuellement si besoin)
function generateDescription(name: string, category: string, specs: ProductSpec[]): string {
  const lines: string[] = [];

  lines.push(`Das Produkt "${name}" ist ein Qualitätsprodukt von HelvetiaWood.`);

  if (category.includes("Brennholz") || category === "Brennholz") {
    lines.push("Unser Brennholz wird kammertrocken geliefert (Restfeuchte unter 18 %) und ist sofort einsatzbereit für eine saubere, effiziente Verbrennung in Kaminöfen, Cheminées und Kamineinsätzen.");
    lines.push("Die Lieferung erfolgt auf Paletten frei Bordsteinkante in der ganzen Schweiz innerhalb von 24 bis 72 Stunden.");
  } else if (category === "Holzpellets") {
    lines.push("ENplus A1 zertifizierte Holzpellets für höchste Energieeffizienz und saubere Verbrennung in Pelletöfen und Pelletkesseln.");
    lines.push("Lieferung auf Palette (66 Säcke à 15 kg) frei Bordsteinkante in der ganzen Schweiz innerhalb von 24 bis 72 Stunden.");
  } else if (category === "Holzbriketts") {
    lines.push("Hochverdichtete Holzbriketts aus reinem Hartholz für lange Brenndauer und gleichmäßige Wärmeabgabe.");
    lines.push("Lieferung auf Palette (960 kg) frei Bordsteinkante in der ganzen Schweiz innerhalb von 24 bis 72 Stunden.");
  } else if (category === "Kaminofen") {
    lines.push("Qualitativ hochwertiger Kaminofen für effizientes und umweltfreundliches Heizen mit Holz.");
    lines.push("Lieferung und Montage auf Anfrage möglich. Kontaktieren Sie uns für eine persönliche Beratung.");
  } else if (category === "Anzünder") {
    lines.push("100 % natürliche Holzwolle-Anzünder, geruchsneutral und zuverlässig. Ideal für Kaminöfen, Cheminées, Grill und Lagerfeuer.");
  }

  return lines.join("\n\n");
}

// Données produits enrichies
const rawProducts = [
  { id: "prod-1", discount: "-24 %", category: "Esche – Brennholz", title: "Palette Gespaltenes und Kammertrockenes Eschenbrennholz, 25 cm", rating: 5, reviewsCount: 214, oldPrice: 439.00, price: 307.30, image: "/img/prod/hele-pallet-essenhout-schuin-transparant-light-2-2-1.jpg" },
  { id: "prod-2", discount: "-21 %", category: "Buche – Brennholz", title: "Palette Gespaltenes und Kammertrockenes Eichenbrennholz, 25 cm", rating: 5, reviewsCount: 431, oldPrice: 429.00, price: 300.30, image: "/img/prod/hele-pallet-eikenhout-schuin-transparant-light-1.jpg" },
  { id: "prod-3", category: "Esche – Brennholz", title: "Halbpalette Gespaltenes Brennholz (Birke & Esche)", rating: 4.5, reviewsCount: 279, price: 195.30, image: "/img/prod/halve-pallet-berken-essen-mix-schuin-transparant-light.jpg" },
  { id: "prod-4", discount: "-22 %", category: "Hainbuche – Brennholz", title: "Palette Gespaltenes und Kammertrockenes Hainbuchenbrennholz, 25 cm", rating: 4, reviewsCount: 58, oldPrice: 449.00, price: 314.30, image: "/img/prod/hele-pallet-haagbeuk-schuin-transparant-light_2-1.jpg" },
  { id: "prod-5", discount: "-30 %", category: "Anzünder", title: "100% Natürliche Holzwolle-Kaminanzünder (50 Stück)", rating: 4, reviewsCount: 58, oldPrice: 8.00, price: 5.60, image: "/img/prod/allume-feu-100-naturel-en-laine-de-bois-50-pcs-2-430x430.webp" },
  { id: "prod-6", discount: "-30 %", category: "Buche – Brennholz", title: "120 kg Trockenes Buchenholz, Brennholz, Anfeuerholz, Hartholz", rating: 4, reviewsCount: 58, oldPrice: 84.00, price: 58.80, image: "/img/prod/7c66e9cf-d354-4e2f-9af7-8e6ccf87c873-400x300.avif" },
  { id: "prod-7", discount: "-30 %", category: "Birke – Brennholz", title: "88 Säcke Gespaltenes und Kammertrockenes Birkenbrennholz, 25 cm", rating: 4, reviewsCount: 58, oldPrice: 409.00, price: 286.30, image: "/img/prod/80-zakken-haardhout_2-430x430.png" },
  { id: "prod-8", discount: "-30 %", category: "Holzpellets", title: "Bioenergie-Pellets – Palette mit 66 Säcken à 15 kg", rating: 4, reviewsCount: 58, oldPrice: 380.00, price: 266.00, image: "/img/prod/74-large_default-1-430x430.webp" },
  { id: "prod-9", discount: "-30 %", category: "Brennholz", title: "Brennholz – 25 cm – Bündel auf Palette (1,3 m³) – Extra Trocken", rating: 4, reviewsCount: 58, oldPrice: 301.00, price: 210.70, image: "/img/prod/bois25-extrasec-brz-430x430.webp" },
  { id: "prod-10", discount: "-31 %", category: "Brennholz", title: "Brennholz – 33 cm – Bündel auf Palette (1,7 m³)", rating: 4, reviewsCount: 58, oldPrice: 310.00, price: 215.00, image: "/img/prod/buches-de-bois-sec-40cm-3-1-430x430.webp" },
  { id: "prod-11", discount: "-28 %", category: "Brennholz", title: "Brennholz Lose, Geschnitten auf 50 cm, 100 % Hartholz", rating: 4, reviewsCount: 58, oldPrice: 65.00, price: 46.50, image: "/img/prod/Bois-Vrac-arrivage-scaled-2-430x410.webp" },
  { id: "prod-12", discount: "-30 %", category: "Holzpellets", title: "Butagaz Holzpellets, Palette mit 66 Säcken à 15 kg", rating: 4, reviewsCount: 58, oldPrice: 400.00, price: 280.00, image: "/img/prod/image-3-1-430x385.webp" },
  { id: "prod-13", discount: "-8 %", category: "Holzbriketts", title: "Pollmeier Premium Plus Buchenholzbriketts, 960 kg", rating: 4, reviewsCount: 58, oldPrice: 310.00, price: 286.30, image: "/img/prod/Pollmeier10Palette-Photoroom-430x430.jpg" },
  { id: "prod-14", discount: "-30 %", category: "Holzpellets", title: "ECOBIO Holzpellets, Palette mit 66 Säcken à 15 kg", rating: 4, reviewsCount: 58, oldPrice: 425.00, price: 297.00, image: "/img/prod/ECOBIO-1-PALETTE-600x658-1-1-430x472.webp" },
  { id: "prod-15", discount: "-26 %", category: "Holzpellets", title: "Helios Holzpellets – Palette mit 65 Säcken à 15 kg", rating: 4, reviewsCount: 58, oldPrice: 360.00, price: 266.00, image: "/img/prod/20-large_default-1-1-430x430.webp" },
  { id: "prod-16", discount: "-30 %", category: "Holzbriketts", title: "Uckermark Holzbriketts, 960 kg", rating: 4, reviewsCount: 58, oldPrice: 329.00, price: 230.30, image: "/img/prod/holzbriketts-uckermark-palettenware-960kg-informationen-430x430.jpg" },
  { id: "prod-17", discount: "-26 %", category: "Holzpellets", title: "Green Energy Pellets – Palette mit 65 Säcken à 15 kg", rating: 4, reviewsCount: 58, oldPrice: 360.00, price: 266.00, image: "/img/prod/3-Pellet-Green-Energy-Palette-de-65-sacs-de-15-kg-1-430x430.webp" },
  { id: "prod-18", discount: "-30 %", category: "Kaminofen", title: "TORON 50 8 kW – Kaminofen von DEVILLE", rating: 5, reviewsCount: 214, oldPrice: 1342.00, price: 939.40, image: "/img/prod/poele-bois-deville-toron-50-8-1-2-300x300.webp" },
  { id: "prod-19", discount: "-30 %", category: "Kaminofen", title: "Kaminofen SARA 12 kW – INTERSTOVES", rating: 5, reviewsCount: 431, oldPrice: 577.00, price: 403.90, image: "/img/prod/poele-bois-interstoves-sara-12-300x300.webp" },
  { id: "prod-20", discount: "-30 %", category: "Kaminofen", title: "Kaminofen SANDY 8 kW – LAB – DEVILLE", rating: 4.5, reviewsCount: 1142, oldPrice: 1142.00, price: 799.40, image: "/img/prod/poele-bois-deville-sandy-8-300x300.webp" },
  { id: "prod-21", discount: "-30 %", category: "Kaminofen", title: "Kaminofen LYA 12 kW – INTERSTOVES", rating: 4, reviewsCount: 58, oldPrice: 489.00, price: 342.30, image: "/img/prod/poele-bois-interstoves-lya-12-300x300.webp" },
  { id: "prod-22", discount: "-30 %", category: "Kaminofen", title: "ALESSIA 14 kW – Kaminofen von INTERSTOVES", rating: 4, reviewsCount: 58, oldPrice: 577.00, price: 403.90, image: "/img/prod/poele-bois-interstoves-alessia-14-2-300x300.webp" },
  { id: "prod-23", discount: "-30 %", category: "Kaminofen", title: "Raumluftunabhängiger Kaminofen EGUZKI 6 kW – DEVILLE", rating: 4, reviewsCount: 58, oldPrice: 2600.00, price: 1820.00, image: "/img/prod/poele-bois-deville-eguzki-6-300x300.webp" },
];

// Construction des produits enrichis
export const productsData: Product[] = rawProducts.map((p) => {
  const slug = generateSlug(p.title);
  const specs = extractSpecs(p.title, p.category);
  const discountPercent = calcDiscountPercent(p.price, p.oldPrice);
  const shortDescription = generateShortDescription(p.title, p.category, specs);
  const description = generateDescription(p.title, p.category, specs);

  // Déterminer l'unité
  let unit = "Palette";
  if (p.category === "Holzpellets") unit = "Palette (66 Säcke à 15 kg)";
  else if (p.category === "Holzbriketts") unit = "Palette (960 kg)";
  else if (p.category === "Anzünder") unit = "Set (50 Stück)";
  else if (p.category === "Kaminofen") unit = "Stück";
  else if (p.title.toLowerCase().includes("halbpalette") || p.title.toLowerCase().includes("halbe pallette")) unit = "Halbpalette";
  else if (p.title.toLowerCase().includes("bündel")) unit = "Palette (Bündel)";
  else if (p.title.toLowerCase().includes("lose")) unit = "Lose (m³)";
  else if (p.title.toLowerCase().includes("säcke")) unit = "Palette (Säcke)";

  return {
    id: p.id,
    slug,
    name: p.title,
    category: p.category,
    price: p.price,
    oldPrice: p.oldPrice,
    discountPercent,
    image: p.image,
    shortDescription,
    description,
    specs,
    unit,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
  };
});

// Vérification unicité des slugs
const slugs = productsData.map(p => p.slug);
const duplicates = slugs.filter((slug, i) => slugs.indexOf(slug) !== i);
if (duplicates.length > 0) {
  console.warn("⚠️ Slugs dupliqués détectés :", duplicates);
}

// Export helper functions
export function getProductBySlug(slug: string): Product | undefined {
  return productsData.find(p => p.slug === slug);
}

export function getProductsByCategory(category: string): Product[] {
  return productsData.filter(p => p.category === category);
}

export function getAllCategories(): string[] {
  return [...new Set(productsData.map(p => p.category))].sort();
}

export function getRelatedProducts(currentSlug: string, limit = 4): Product[] {
  const current = getProductBySlug(currentSlug);
  if (!current) return [];
  return productsData
    .filter(p => p.category === current.category && p.slug !== currentSlug)
    .slice(0, limit);
}