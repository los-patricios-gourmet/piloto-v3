import Link from "@/components/route-motion";
import { notFound } from "next/navigation";
import {
  assortment,
  findItem,
  guideFor,
  isMarket,
  recipes,
} from "@/data/commerce";
import { photo } from "@/components/photograph";
import { ItemCard, ProductSelection } from "@/features/v3/shop";
export function generateStaticParams() {
  return (["pe", "cl"] as const).flatMap((country) =>
    assortment(country).map((item) => ({ country, slug: item.id })),
  );
}
export const dynamicParams = false;
const extras: Record<string, string[]> = {
  caviar: ["caviar-perlas"],
  foie: ["foie"],
  magret: ["magret-plato"],
  confit: ["confit-mesa"],
  torchon: ["torchon-mesa"],
  "accesorios-caviar": ["abridor-dorado-uraqi"],
};
const complements: Record<string, string[]> = {
  caviar: ["accesorios-caviar"],
  "accesorios-caviar": ["caviar"],
  fresca: ["congelada"],
  congelada: ["fresca"],
  foie: ["escalopas", "torchon"],
};
export default async function Page({
  params,
}: {
  params: Promise<{ country: string; slug: string }>;
}) {
  const { country, slug } = await params;
  if (!isMarket(country)) notFound();
  const item = findItem(country, slug);
  if (!item) notFound();
  const images = [
    { image: photo(item.img), alt: item.title },
    ...(extras[slug] ?? [])
      .map((name) => ({
        image: photo(name),
        alt: `${item.title} · ${name.replaceAll("-", " ")}`,
      }))
      .filter(({ image }) => image.src),
  ];
  const related = recipes(country).filter((recipe) =>
    recipe.products.includes(slug),
  );
  const others = (complements[slug] ?? []).flatMap(
    (id) => findItem(country, id) ?? [],
  );
  return (
    <main className="band">
      <Link className="text-button" href={`/${country}/catalogo`}>
        ← Volver al catálogo
      </Link>
      <ProductSelection market={country} item={item} images={images} />
      <section className="detail-context">
        <h2>En la mesa</h2>
        <p>{item.use}</p>
        {guideFor(slug) && (
          <Link
            className="button"
            href={`/${country}/asesor-gourmet?producto=${slug}`}
          >
            Calcular porciones
          </Link>
        )}
        {related.map((recipe) => (
          <p key={recipe.id}>
            <Link href={`/${country}/recetas/${recipe.id}`}>
              {recipe.title}
            </Link>
          </p>
        ))}
      </section>
      {others.length > 0 && (
        <section>
          <h2>Complementa tu selección</h2>
          <div className="product-grid">
            {others.map((item) => (
              <ItemCard
                key={item.id}
                market={country}
                card={{ item, image: photo(item.img) }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
