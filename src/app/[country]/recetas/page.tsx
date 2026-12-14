import Link from "@/components/route-motion";
import { Chapter } from "@/components/chapter";
import { notFound } from "next/navigation";
import { isMarket, recipes } from "@/data/commerce";
import { photo } from "@/components/photograph";
import { Visual } from "@/components/visual";
export const metadata = { title: "Recetas" };
export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  return (
    <main className="band">
      <div className="page-heading">
        <p className="kicker">En la cocina</p>
        <h1>
          Recetas para <em>compartir.</em>
        </h1>
      </div>
      {recipes(country).map((recipe) => (
        <Chapter kind="recipe" key={recipe.id}>
          <article className="editorial recipe-row">
            <Visual image={photo(recipe.image)} alt={recipe.imageAlt} />
            <div>
              <h2>{recipe.title}</h2>
              <p>{recipe.description}</p>
              <Link
                className="text-button"
                href={`/${country}/recetas/${recipe.id}`}
              >
                Leer receta →
              </Link>
            </div>
          </article>
        </Chapter>
      ))}
    </main>
  );
}
