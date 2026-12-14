import Link from "@/components/route-motion";
import { notFound } from "next/navigation";
import {
  assortment,
  findItem,
  guideFor,
  highlights,
  isMarket,
  recipes,
} from "@/data/commerce";
import { photo } from "@/components/photograph";
import { Chapter } from "@/components/chapter";
import { Visual } from "@/components/visual";
import { Hero } from "@/features/v3/entrance";
import { RecipeFeature, TablePlanner } from "@/features/v3/editorial";
import { ItemCard } from "@/features/v3/shop";

export default async function Home({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  const slides = highlights(country).flatMap(({ item, visual }) => {
    const image = photo(visual?.image ?? item.img);
    return image.src
      ? [
          {
            item,
            image,
            alt: visual?.alt ?? item.title,
            position: visual?.position,
            fit: image.illustrative ? undefined : visual?.fit,
          },
        ]
      : [];
  });
  const selections = (
    country === "cl"
      ? ["caviar", "foie", "torchon"]
      : ["fresca", "wagyu", "caviar"]
  ).flatMap((id) => findItem(country, id) ?? []);
  const ingredients = assortment(country)
    .filter((item) => guideFor(item.id))
    .map(({ id, title }) => ({ id, title }));
  return (
    <main className="market-home">
      <Hero market={country} slides={slides} />
      <Chapter kind="collection" className="band collection-edit">
        <div className="section-heading">
          <div>
            <p className="kicker">Selección comercial</p>
            <h2>
              Ingredientes con <em>carácter.</em>
            </h2>
          </div>
          <Link className="text-button" href={`/${country}/catalogo`}>
            Ver toda la colección →
          </Link>
        </div>
        <div className="collection-grid">
          {selections.map((item) => (
            <div key={item.id}>
              <ItemCard
                market={country}
                card={{ item, image: photo(item.img) }}
              />
            </div>
          ))}
        </div>
      </Chapter>
      <TablePlanner market={country} ingredients={ingredients} />
      <RecipeFeature
        market={country}
        entries={recipes(country).map((recipe) => ({
          recipe,
          image: photo(recipe.image),
        }))}
      />
      <Chapter kind="story" className="band story-edit">
        <div className="story-photo">
          <Visual
            image={photo(country === "pe" ? "trufa-pasta" : "caviar-lata")}
            alt="Inspiración para la buena mesa"
          />
        </div>
        <div>
          <p className="kicker">Nuestra historia</p>
          <h2>
            <span>Una familia.</span>
            <span>Dos países.</span>
            <em>La misma mesa.</em>
          </h2>
          <Link className="text-button" href={`/${country}/nosotros`}>
            Conoce Los Patricios Gourmet →
          </Link>
        </div>
      </Chapter>
    </main>
  );
}
