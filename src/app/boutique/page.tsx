import ShopGrid from "@/components/ShopGrid";

export const metadata = {
  title: "Shop | HelvetiaWood",
  description: "Entdecken Sie unsere komplette Auswahl an Brennholz, Holzpellets und Holzbriketts.",
};

export default async function BoutiquePage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "all";
  const query = typeof params.q === "string" ? params.q : "";
  const scope = params.scope === "category" ? "category" : "all";
  return (
    <main className="shop-page-wrapper">
      <ShopGrid initialCategory={category} initialQuery={query} initialScope={scope} />
    </main>
  );
}
