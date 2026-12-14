import Link from "@/components/route-motion";
import { Chapter } from "@/components/chapter";
import { notFound } from "next/navigation";
import { findItem, isMarket, recipes } from "@/data/commerce";
import { photo } from "@/components/photograph";
import { Visual } from "@/components/visual";
import { ItemCard } from "@/features/v3/shop";
export function generateStaticParams() {
  return (["pe", "cl"] as const).flatMap((country) =>
    recipes(country).map((recipe) => ({ country, slug: recipe.id })),
  );
}
export const dynamicParams = false;
export default async function Page({
  params,
}: {
  params: Promise<{ country: string; slug: string }>;
}) {
  const { country, slug } = await params;
  if (!isMarket(country)) notFound();
  const recipe = recipes(country).find((recipe) => recipe.id === slug);
  if (!recipe) notFound();
  return (
    <main className="band">
      <Link href={`/${country}/recetas`}>← Todas las recetas</Link>
      <div className="editorial recipe-row">
        <Visual image={photo(recipe.image)} alt={recipe.imageAlt} eager />
        <div>
          <h1>{recipe.title}</h1>
          <p>{recipe.description}</p>
        </div>
      </div>
      <div className="recipe-content">
        <Chapter kind="ingredients">
          <h2>Ingredientes</h2>
          <ul>
            {recipe.ingredients.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </Chapter>
        <Chapter kind="method">
          <h2>Preparación</h2>
          <ol>
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p>{recipe.tip}</p>
        </Chapter>
      </div>
      <h2>Ingredientes de nuestra colección</h2>
      <div className="product-grid">
        {recipe.products.flatMap((id) => {
          const item = findItem(country, id);
          return item
            ? [
                <div key={id}>
                  <ItemCard
                    market={country}
                    card={{ item, image: photo(item.img) }}
                  />
                  <Link
                    className="text-button"
                    href={`/${country}/asesor-gourmet?producto=${id}`}
                  >
                    Calcular porciones →
                  </Link>
                </div>,
              ]
            : [];
        })}
      </div>
    </main>
  );
}
