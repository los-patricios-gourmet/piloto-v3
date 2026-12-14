"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Chapter } from "@/components/chapter";
import { Visual } from "@/components/visual";
import Link from "@/components/route-motion";
import { useDemo } from "@/features/demo-store";
import {
  guideFor,
  highlights,
  marketNames,
  type Market,
} from "@/data/commerce";
import {
  frameKey,
  liveItem,
  liveItems,
  publishedRecipes,
  recipePath,
} from "@/data/demo";
import { photo } from "@/data/photography";
import { Hero } from "./entrance";
import { RecipeFeature, TablePlanner } from "./editorial";
import { Catalogue, ItemCard, ProductSelection } from "./shop";
import { Advisor } from "./booking";
import { Causes, Contact } from "./navigation";

export function LiveHome({ market }: { market: Market }) {
  const { data } = useDemo();
  const shop = data[market];
  const base = highlights(market);
  const slides = shop.settings.hero.flatMap((entry) => {
    const item = liveItem(shop, entry.id);
    if (!item) return [];
    const visual = base.find(
      (candidate) => candidate.item.id === item.id,
    )?.visual;
    const original = base.find((candidate) => candidate.item.id === item.id)
      ?.item.img;
    const defaultImage =
      visual?.image && photo(visual.image).src ? visual.image : item.img;
    const image = photo(
      entry.image ?? (original === item.img ? defaultImage : item.img),
    );
    const frame = shop.frames[frameKey(image.id, "hero")];
    if (!image.src) return [];
    return [
      {
        item,
        image,
        alt:
          frame?.alt ?? (image.id === visual?.image ? visual.alt : item.title),
        position: frame
          ? `${frame.x}% ${frame.y}%`
          : !image.illustrative
            ? visual?.position
            : undefined,
        fit: frame?.fit ?? (!image.illustrative ? visual?.fit : undefined),
      },
    ];
  });
  const selected = shop.settings.featured.flatMap(
    (id) => liveItem(shop, id) ?? [],
  );
  const ingredients = liveItems(shop)
    .filter((item) => guideFor(item.id) && item.offers.length)
    .map(({ id, title }) => ({ id, title }));
  const recipeEntries = shop.settings.recipeHighlights.flatMap((id) => {
    const recipe = publishedRecipes(shop).find((item) => item.id === id);
    return recipe
      ? [
          {
            recipe,
            image: {
              ...photo(recipe.image),
              frame:
                shop.frames[frameKey(recipe.image, "recipe")] ??
                photo(recipe.image).frame,
            },
          },
        ]
      : [];
  });
  return (
    <main className="market-home">
      <Hero market={market} slides={slides} />
      {selected.length > 0 && (
        <Chapter kind="collection" className="band collection-edit">
          <div className="section-heading">
            <div>
              <p className="kicker">Selección comercial</p>
              <h2>
                Ingredientes con <em>carácter.</em>
              </h2>
            </div>
            <Link className="text-button" href={`/${market}/catalogo`}>
              Ver toda la colección →
            </Link>
          </div>
          <div className="collection-grid">
            {selected.map((item) => (
              <div key={item.id}>
                <ItemCard
                  market={market}
                  card={{ item, image: photo(item.img) }}
                />
              </div>
            ))}
          </div>
        </Chapter>
      )}
      {ingredients.length > 0 && (
        <TablePlanner
          key={ingredients.map(({ id }) => id).join("|")}
          market={market}
          ingredients={ingredients}
        />
      )}
      {recipeEntries.length > 0 && (
        <RecipeFeature
          key={recipeEntries.map(({ recipe }) => recipe.id).join("|")}
          market={market}
          entries={recipeEntries}
        />
      )}
      <Chapter kind="story" className="band story-edit">
        <div className="story-photo">
          <Visual
            image={photo(shop.settings.editorialImage)}
            alt="Inspiración para la buena mesa"
            context="editorial"
            frame={
              shop.frames[frameKey(shop.settings.editorialImage, "editorial")]
            }
          />
        </div>
        <div>
          <p className="kicker">Nuestra historia</p>
          <h2>
            <span>Una familia.</span> <span>Dos países.</span>{" "}
            <em>La misma mesa.</em>
          </h2>
          <Link className="text-button" href={`/${market}/nosotros`}>
            Conoce Los Patricios Gourmet →
          </Link>
        </div>
      </Chapter>
    </main>
  );
}
export function LiveStory({ market }: { market: Market }) {
  const { data } = useDemo();
  const { settings, frames } = data[market];
  return (
    <main>
      <Chapter kind="story" className="story-edit band">
        <div className="story-photo">
          <Visual
            image={photo(settings.storyImage)}
            alt="Inspiración para compartir en la mesa"
            context="corporate"
            frame={frames[frameKey(settings.storyImage, "corporate")]}
          />
        </div>
        <div>
          <p className="kicker">Nuestra historia</p>
          <h1>
            <span>Una familia.</span> <span>Dos países.</span>{" "}
            <em>El mismo amor por la buena mesa.</em>
          </h1>
          <p>
            Los Patricios Gourmet conecta ingredientes y personas en Chile y
            Perú. Una historia familiar que se vive en la cocina y se comparte
            en cada mesa.
          </p>
        </div>
      </Chapter>
      <div className="story-followup band">
        <Causes market={market} />
        <section className="story-contact" id="contacto">
          <h2>Contacto · {marketNames[market]}</h2>
          <p>
            Ana Begoña Lastra Vega · Gerenta general
            <br />
            Andina Gourmet SpA | Los Patricios Gourmet
          </p>
          <Contact market={market} />
        </section>
      </div>
    </main>
  );
}

export function LiveCatalogue({ market }: { market: Market }) {
  const { data } = useDemo();
  return (
    <Catalogue
      market={market}
      cards={liveItems(data[market]).map((item) => ({
        item,
        image: photo(item.img),
      }))}
    />
  );
}
export function LiveAdvisor({ market }: { market: Market }) {
  const { data } = useDemo();
  const items = liveItems(data[market]).filter(
    (item) => guideFor(item.id) && item.offers.length,
  );
  return items.length ? (
    <Advisor
      key={items.map(({ id }) => id).join("|")}
      market={market}
      items={items}
    />
  ) : (
    <main className="band">
      <h1>Asesor gourmet</h1>
      <p>No hay ingredientes disponibles para calcular porciones.</p>
      <Link href={`/${market}/catalogo`}>Volver al catálogo</Link>
    </main>
  );
}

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
function DemoDetail({
  market,
  recipe = false,
}: {
  market: Market;
  recipe?: boolean;
}) {
  const id = useSearchParams().get("item") ?? "";
  return recipe ? (
    <LiveRecipe market={market} slug={id} />
  ) : (
    <LiveProduct market={market} slug={id} />
  );
}
export function DemoDetailPage({
  market,
  recipe = false,
}: {
  market: Market;
  recipe?: boolean;
}) {
  return (
    <Suspense
      fallback={
        <main className="band">
          <h1>{recipe ? "Receta de demostración" : "Ficha de demostración"}</h1>
        </main>
      }
    >
      <DemoDetail market={market} recipe={recipe} />
    </Suspense>
  );
}
export function LiveProduct({
  market,
  slug,
}: {
  market: Market;
  slug: string;
}) {
  const { data } = useDemo();
  const id = slug;
  const shop = data[market];
  const item = liveItem(shop, id);
  if (!item)
    return (
      <main className="band">
        <h1>{id ? "Producto no disponible" : "Ficha de demostración"}</h1>
        <Link href={`/${market}/catalogo`}>Volver al catálogo</Link>
      </main>
    );
  const pictures = [
    item.img,
    ...(extras[id] ?? []).filter((name) => photo(name).src),
    ...item.offers.flatMap(({ image }) =>
      image && photo(image).src ? [image] : [],
    ),
  ];
  const images = [...new Set(pictures)].map((name, index) => ({
    image: photo(name),
    alt:
      index === 0 ? item.title : `${item.title} · ${name.replaceAll("-", " ")}`,
    frame: shop.frames[frameKey(name, "product")],
  }));
  const related = publishedRecipes(shop).filter((recipe) =>
    recipe.products.includes(id),
  );
  const others = (complements[id] ?? []).flatMap(
    (key) => liveItem(shop, key) ?? [],
  );
  return (
    <main className="band">
      <Link className="text-button" href={`/${market}/catalogo`}>
        ← Volver al catálogo
      </Link>
      <ProductSelection key={id} market={market} item={item} images={images} />
      <section className="detail-context">
        <h2>En la mesa</h2>
        <p>{item.use}</p>
        {guideFor(id) && item.offers.length > 0 && (
          <Link
            className="button"
            href={`/${market}/asesor-gourmet?producto=${id}`}
          >
            Calcular porciones
          </Link>
        )}
        {related.map((entry) => (
          <p key={entry.id}>
            <Link href={recipePath(market, entry.id)}>{entry.title}</Link>
          </p>
        ))}
      </section>
      {others.length > 0 && (
        <section>
          <h2>Complementa tu selección</h2>
          <div className="product-grid">
            {others.map((entry) => (
              <ItemCard
                key={entry.id}
                market={market}
                card={{ item: entry, image: photo(entry.img) }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
export function LiveRecipes({ market }: { market: Market }) {
  const { data } = useDemo();
  const shop = data[market];
  const entries = publishedRecipes(shop);
  return (
    <main className="band">
      <div className="page-heading">
        <p className="kicker">En la cocina</p>
        <h1>
          Recetas para <em>compartir.</em>
        </h1>
      </div>
      {!entries.length && <p>Aún no hay recetas publicadas en este mercado.</p>}
      {entries.map((entry) => (
        <Chapter kind="recipe" key={entry.id}>
          <article className="editorial recipe-row">
            <Visual
              image={photo(entry.image)}
              context="recipe"
              frame={shop.frames[frameKey(entry.image, "recipe")]}
              alt={entry.imageAlt}
            />
            <div>
              <h2>{entry.title}</h2>
              <p>{entry.description}</p>
              <Link className="text-button" href={recipePath(market, entry.id)}>
                Leer receta →
              </Link>
            </div>
          </article>
        </Chapter>
      ))}
    </main>
  );
}
export function LiveRecipe({ market, slug }: { market: Market; slug: string }) {
  const { data } = useDemo();
  const id = slug;
  const shop = data[market];
  const recipe = publishedRecipes(shop).find((entry) => entry.id === id);
  return (
    <main className="band">
      <Link href={`/${market}/recetas`}>← Todas las recetas</Link>
      {recipe ? (
        <>
          <div className="editorial recipe-row">
            <Visual
              image={photo(recipe.image)}
              alt={recipe.imageAlt}
              context="recipe"
              frame={shop.frames[frameKey(recipe.image, "recipe")]}
              eager
            />
            <div>
              <h1>{recipe.title}</h1>
              <p>{recipe.description}</p>
              {recipe.servings && <p>{recipe.servings} porciones</p>}
            </div>
          </div>
          <div className="recipe-content">
            <Chapter kind="ingredients">
              <h2>Ingredientes</h2>
              <ul>
                {recipe.ingredients.map((value, index) => (
                  <li key={index}>{value}</li>
                ))}
              </ul>
            </Chapter>
            <Chapter kind="method">
              <h2>Preparación</h2>
              <ol>
                {recipe.steps.map((value, index) => (
                  <li key={index}>{value}</li>
                ))}
              </ol>
              <p>{recipe.tip}</p>
            </Chapter>
          </div>
          <h2>Ingredientes de nuestra colección</h2>
          <div className="product-grid">
            {recipe.products.flatMap((id) => {
              const item = liveItem(shop, id);
              return item
                ? [
                    <div key={id}>
                      <ItemCard
                        market={market}
                        card={{ item, image: photo(item.img) }}
                      />
                      {guideFor(id) && (
                        <Link
                          className="text-button"
                          href={`/${market}/asesor-gourmet?producto=${id}`}
                        >
                          Calcular porciones →
                        </Link>
                      )}
                    </div>,
                  ]
                : [];
            })}
          </div>
        </>
      ) : (
        <h1>{id ? "Receta no disponible" : "Receta de demostración"}</h1>
      )}
    </main>
  );
}
