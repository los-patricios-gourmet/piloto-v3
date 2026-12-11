import Link from "next/link";
import { notFound } from "next/navigation";
import { highlights, isMarket, recipes } from "@/data/commerce";
import { photo } from "@/components/photograph";
import { Visual } from "@/components/visual";
import { Hero } from "@/features/v3/entrance";
import { ItemCard } from "@/features/v3/shop";
export default async function Home({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  const slides = highlights(country).map(({ item, visual }) => ({
    item,
    image: photo(visual?.image ?? item.img),
    alt: visual?.alt ?? item.title,
    position: visual?.position,
    fit: visual?.fit,
  }));
  const selected = (
    country === "pe"
      ? ["foie", "wagyu", "fresca"]
      : ["foie", "torchon", "caviar"]
  ).flatMap((id) => slides.filter((slide) => slide.item.id === id));
  const recipe = recipes(country)[0];
  return (
    <main>
      <Hero market={country} slides={slides} />
      <section className="band">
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
        <div className="product-grid home-selection">
          {selected.map(({ item }) => (
            <ItemCard
              key={item.id}
              market={country}
              card={{ item, image: photo(item.img) }}
            />
          ))}
        </div>
      </section>
      <section className="advisor-strip band">
        <div>
          <p className="kicker">Asesor gourmet</p>
          <h2>
            ¿Cuánto necesitas
            <br /> para tu mesa?
          </h2>
        </div>
        <div>
          <p>
            Elige el ingrediente y la ocasión. Calcula porciones y encuentra una
            presentación para tus invitados.
          </p>
          <Link className="button gold" href={`/${country}/asesor-gourmet`}>
            Calcular porciones →
          </Link>
        </div>
      </section>
      <section className="band editorial">
        <Visual image={photo(recipe.image)} alt={recipe.imageAlt} />
        <div>
          <p className="kicker">En la cocina</p>
          <h2>{recipe.title}</h2>
          <p>{recipe.description}</p>
          <div className="actions">
            <Link className="button" href={`/${country}/recetas/${recipe.id}`}>
              Leer receta
            </Link>
            <Link href={`/${country}/recetas`}>Ver más recetas</Link>
          </div>
        </div>
      </section>
      <section className="story-panel band">
        <p className="kicker">Nuestra historia</p>
        <h2>
          Una familia. Dos países.
          <br />
          <em>El mismo amor por la buena mesa.</em>
        </h2>
        <Link className="text-button" href={`/${country}/nosotros`}>
          Conoce Los Patricios Gourmet →
        </Link>
      </section>
    </main>
  );
}
