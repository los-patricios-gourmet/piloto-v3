"use client";

import { useState } from "react";
import { Visual } from "@/components/visual";
import { approvedPhotos, photo } from "@/data/photography";
import {
  frameKey,
  photoIds,
  slugify,
  type MarketData,
  type ManagedRecipe,
} from "@/data/demo";
import {
  initialFrame,
  type PhotoContext,
  type PhotoFrame,
} from "@/data/photo-frame";
import { PhotoOptions, type ModuleProps } from "./catalog";
import { Editor, Grid, Status, field, nullable, rows } from "./ui";

export function Recipes({ market, data, commit }: ModuleProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [visibility, setVisibility] = useState("");
  const recipe = data.recipes.find(({ id }) => id === selected);
  return (
    <>
      <Grid
        items={data.recipes.filter(
          ({ active }) => !visibility || active === (visibility === "live"),
        )}
        identity={({ id }) => id}
        match={({ title, description }) => title + " " + description}
        tools={
          <>
            <label>
              Publicación
              <select
                value={visibility}
                onChange={(event) => setVisibility(event.target.value)}
              >
                <option value="">Todas</option>
                <option value="live">Publicadas</option>
                <option value="draft">Borradores</option>
              </select>
            </label>
            <button className="studio-primary" onClick={() => setSelected("")}>
              Nueva receta
            </button>
          </>
        }
        columns={[
          { title: "Receta", cell: ({ title }) => title },
          {
            title: "Porciones",
            cell: ({ servings }) => servings ?? "Por confirmar",
          },
          {
            title: "Estado",
            cell: ({ active }) => (
              <Status>{active ? "Publicada" : "Borrador"}</Status>
            ),
          },
          {
            title: "Acción",
            cell: ({ id, title }) => (
              <button onClick={() => setSelected(id)}>Editar {title}</button>
            ),
          },
        ]}
      />
      {selected !== null && (
        <Editor
          title={recipe ? "Editar receta" : "Nueva receta"}
          side
          close={() => setSelected(null)}
          save={(values) => {
            const title = field(values, "title"),
              id = recipe?.id ?? slugify(title),
              ingredients = rows(field(values, "ingredients")),
              steps = rows(field(values, "steps")),
              servings = nullable(values, "servings");
            if (
              !id ||
              !title ||
              !ingredients.length ||
              !steps.length ||
              (servings !== null &&
                (!Number.isInteger(servings) || servings <= 0))
            )
              throw Error(
                "Indica un título, ingredientes, preparación y porciones válidas.",
              );
            const next: ManagedRecipe = {
              id,
              title,
              description: field(values, "description"),
              image: field(values, "image"),
              imageAlt: field(values, "alt") || title,
              tip: field(values, "tip"),
              countries: [market === "cl" ? "Chile" : "Perú"],
              ingredients,
              steps,
              servings,
              active: values.has("active"),
              products: values.getAll("products").map(String),
            };
            commit((current) => {
              if (!recipe && current.recipes.some((item) => item.id === id))
                throw Error("Ya existe una receta con ese título.");
              const recipeHighlights = current.settings.recipeHighlights.filter(
                (item) => item !== id,
              );
              if (values.has("featured"))
                recipeHighlights.splice(
                  Math.max(
                    0,
                    current.settings.recipeHighlights.indexOf(id) === -1
                      ? recipeHighlights.length
                      : current.settings.recipeHighlights.indexOf(id),
                  ),
                  0,
                  id,
                );
              return {
                ...current,
                recipes: recipe
                  ? current.recipes.map((item) =>
                      item.id === id ? next : item,
                    )
                  : [...current.recipes, next],
                settings: { ...current.settings, recipeHighlights },
              };
            }, "Receta guardada");
          }}
        >
          <label>
            Título
            <input
              name="title"
              defaultValue={recipe?.title}
              required
              maxLength={100}
            />
          </label>
          <label>
            Descripción
            <textarea
              name="description"
              defaultValue={recipe?.description}
              required
              maxLength={500}
            />
          </label>
          <label>
            Ingredientes, uno por línea
            <textarea
              rows={5}
              name="ingredients"
              defaultValue={recipe?.ingredients.join("\n")}
              required
            />
          </label>
          <label>
            Preparación, un paso por línea
            <textarea
              rows={5}
              name="steps"
              defaultValue={recipe?.steps.join("\n")}
              required
            />
          </label>
          <label>
            Porciones
            <input
              type="number"
              name="servings"
              min="1"
              defaultValue={recipe?.servings ?? ""}
            />
          </label>
          <label>
            Consejo
            <textarea name="tip" defaultValue={recipe?.tip} />
          </label>
          <label>
            Fotografía
            <select name="image" defaultValue={recipe?.image ?? ""}>
              <option value="">Sin fotografía</option>
              {recipe?.image && !photoIds.includes(recipe.image) && (
                <option value={recipe.image}>
                  Referencia original pendiente
                </option>
              )}
              <PhotoOptions />
            </select>
          </label>
          <label>
            Texto alternativo
            <input name="alt" defaultValue={recipe?.imageAlt} />
          </label>
          <fieldset>
            <legend>Productos asociados</legend>
            {data.products.map(({ id, title }) => (
              <label className="studio-check" key={id}>
                <input
                  type="checkbox"
                  value={id}
                  name="products"
                  defaultChecked={recipe?.products.includes(id)}
                />
                {title}
              </label>
            ))}
          </fieldset>
          <label className="studio-check">
            <input
              type="checkbox"
              name="active"
              defaultChecked={recipe?.active ?? false}
            />{" "}
            Publicar receta
          </label>
          <label className="studio-check">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={
                !!recipe && data.settings.recipeHighlights.includes(recipe.id)
              }
            />{" "}
            Destacar en Inicio
          </label>
        </Editor>
      )}
    </>
  );
}

const contexts: { id: PhotoContext; name: string }[] = [
  { id: "catalog", name: "Catálogo" },
  { id: "home", name: "Tarjetas de Inicio" },
  { id: "hero", name: "Carrusel" },
  { id: "product", name: "Ficha y presentación" },
  { id: "recipe", name: "Recetas" },
  { id: "corporate", name: "Historia" },
  { id: "editorial", name: "Editorial" },
  { id: "admin", name: "Miniaturas" },
];
const ratios: NonNullable<PhotoFrame["ratio"]>[] = [
  "4 / 3",
  "4 / 5",
  "16 / 9",
  "1 / 1",
];

export function Photography({ data, commit }: ModuleProps) {
  const [id, setId] = useState("");
  const [filter, setFilter] = useState("");
  return (
    <>
      <Grid
        items={photoIds.filter(
          (id) =>
            !filter || photo(id).illustrative === (filter === "illustrative"),
        )}
        identity={(id) => id}
        match={(id) =>
          id +
          " " +
          (approvedPhotos.find((entry) => entry.id === id)?.origin ??
            "Ilustración del piloto")
        }
        tools={
          <label>
            Procedencia
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Todas</option>
              <option value="illustrative">Ilustraciones del piloto</option>
              <option value="approved">Originales aprobadas</option>
            </select>
          </label>
        }
        columns={[
          {
            title: "Recurso",
            cell: (id) => (
              <div className="studio-product">
                <div className="studio-thumb">
                  <Visual
                    image={photo(id)}
                    alt={id}
                    context="admin"
                    frame={data.frames[frameKey(id, "admin")]}
                  />
                </div>
                {id}
              </div>
            ),
          },
          {
            title: "Origen y permiso",
            cell: (id) => {
              const entry = approvedPhotos.find((entry) => entry.id === id);
              return entry ? (
                <>
                  {entry.origin} ·{" "}
                  {entry.permission === "public-repository"
                    ? "Git y web"
                    : "Solo web"}
                </>
              ) : (
                "Ilustrativa versionada"
              );
            },
          },
          {
            title: "Asociaciones",
            cell: (id) =>
              [
                ...data.products
                  .filter(
                    (item) =>
                      item.img === id ||
                      item.offers.some(({ image }) => image === id),
                  )
                  .map(({ title }) => title),
                ...data.recipes
                  .filter(({ image }) => image === id)
                  .map(({ title }) => title),
                ...(data.settings.storyImage === id ? ["Historia"] : []),
                ...(data.settings.editorialImage === id ? ["Editorial"] : []),
                ...(data.settings.hero.some(({ image }) => image === id)
                  ? ["Carrusel"]
                  : []),
              ].join(", ") || "Sin asignar",
          },
          {
            title: "Acción",
            cell: (id) => (
              <button onClick={() => setId(id)}>Encuadre · {id}</button>
            ),
          },
        ]}
      />
      {id && (
        <PhotoEditor
          id={id}
          data={data}
          commit={commit}
          close={() => setId("")}
        />
      )}
    </>
  );
}
function PhotoEditor({
  id,
  data,
  commit,
  close,
}: Pick<ModuleProps, "data" | "commit"> & { id: string; close: () => void }) {
  const [context, setContext] = useState<PhotoContext>("catalog");
  const [draft, setDraft] = useState<PhotoFrame>(
    () =>
      data.frames[frameKey(id, "catalog")] ??
      photo(id).frame ??
      initialFrame(id, "catalog"),
  );
  const [association, setAssociation] = useState("");
  return (
    <Editor
      title={`Encuadre · ${id}`}
      close={close}
      side
      save={() => {
        commit((current) => {
          let next: MarketData = {
            ...current,
            frames: { ...current.frames, [frameKey(id, context)]: draft },
          };
          const [entity, key, offer] = association.split("/");
          if (entity === "product" || entity === "offer")
            next = {
              ...next,
              products: next.products.map((product) =>
                product.id !== key
                  ? product
                  : entity === "product"
                    ? { ...product, img: id }
                    : {
                        ...product,
                        offers: product.offers.map((item) =>
                          item.id === offer ? { ...item, image: id } : item,
                        ),
                      },
              ),
            };
          if (entity === "recipe")
            next = {
              ...next,
              recipes: next.recipes.map((entry) =>
                entry.id === key ? { ...entry, image: id } : entry,
              ),
            };
          if (entity === "story" || entity === "editorial")
            next = {
              ...next,
              settings: {
                ...next.settings,
                [entity === "story" ? "storyImage" : "editorialImage"]: id,
              },
            };
          if (entity === "hero")
            next = {
              ...next,
              settings: {
                ...next.settings,
                hero: next.settings.hero.map((entry) =>
                  entry.id === key ? { ...entry, image: id } : entry,
                ),
              },
            };
          return next;
        }, "Encuadre y asociaciones guardados");
      }}
    >
      <label>
        Contexto
        <select
          value={context}
          onChange={(event) => {
            const value = event.target.value as PhotoContext;
            setContext(value);
            setDraft(
              data.frames[frameKey(id, value)] ??
                photo(id).frame ??
                initialFrame(id, value),
            );
          }}
        >
          {contexts.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div
        className="studio-frame"
        style={{
          aspectRatio:
            context === "catalog" ? "4 / 3" : (draft.ratio ?? "4 / 3"),
        }}
      >
        <Visual image={photo(id)} alt={id} frame={draft} />
      </div>
      <label>
        Ajuste
        <select
          value={draft.fit}
          onChange={(event) =>
            setDraft({
              ...draft,
              fit: event.target.value === "contain" ? "contain" : "cover",
            })
          }
        >
          <option value="cover">Cubrir marco</option>
          <option value="contain">Mostrar completa</option>
        </select>
      </label>
      <label>
        Foco horizontal · {draft.x}%
        <input
          type="range"
          value={draft.x}
          onChange={(event) =>
            setDraft({ ...draft, x: event.target.valueAsNumber })
          }
        />
      </label>
      <label>
        Foco vertical · {draft.y}%
        <input
          type="range"
          value={draft.y}
          onChange={(event) =>
            setDraft({ ...draft, y: event.target.valueAsNumber })
          }
        />
      </label>
      <label>
        Proporción
        <select
          disabled={context === "catalog"}
          value={context === "catalog" ? "4 / 3" : (draft.ratio ?? "")}
          onChange={(event) =>
            setDraft({
              ...draft,
              ratio: (event.target.value || undefined) as PhotoFrame["ratio"],
            })
          }
        >
          <option value="">Propia del contexto</option>
          {ratios.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <label>
        Texto alternativo
        <input
          value={draft.alt ?? ""}
          maxLength={160}
          onChange={(event) => setDraft({ ...draft, alt: event.target.value })}
        />
      </label>
      <label>
        Asignar a
        <select
          value={association}
          onChange={(event) => setAssociation(event.target.value)}
        >
          <option value="">Solo guardar encuadre</option>
          <option value="story">Historia</option>
          <option value="editorial">Editorial de Inicio</option>
          <optgroup label="Productos">
            {data.products.map(({ id, title }) => (
              <option key={id} value={`product/${id}`}>
                {title}
              </option>
            ))}
          </optgroup>
          <optgroup label="Presentaciones">
            {data.products.flatMap((product) =>
              product.offers.map((offer) => (
                <option
                  key={product.id + "/" + offer.id}
                  value={`offer/${product.id}/${offer.id}`}
                >
                  {product.title} · {offer.label}
                </option>
              )),
            )}
          </optgroup>
          <optgroup label="Recetas">
            {data.recipes.map(({ id, title }) => (
              <option key={id} value={`recipe/${id}`}>
                {title}
              </option>
            ))}
          </optgroup>
          <optgroup label="Carrusel">
            {data.settings.hero.map(({ id }) => (
              <option key={id} value={`hero/${id}`}>
                {data.products.find((item) => item.id === id)?.title}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
    </Editor>
  );
}

export function Settings({ data, commit }: ModuleProps) {
  const [pane, setPane] = useState<"contact" | "home" | null>(null);
  const [hero, setHero] = useState<string[]>([]);
  const [featured, setFeatured] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<string[]>([]);
  const settings = data.settings;
  const products = data.products.map(({ id, title }) => ({ id, title }));
  return (
    <>
      <div className="studio-charts">
        <section className="studio-panel studio-chart">
          <h2>Portada comercial</h2>
          <p>
            {settings.hero.length} salidas en carrusel configuradas ·{" "}
            {settings.featured.length} destacados ·{" "}
            {settings.recipeHighlights.length} recetas destacadas
          </p>
          <button
            onClick={() => {
              setHero(settings.hero.map(({ id }) => id));
              setFeatured(settings.featured);
              setRecipes(settings.recipeHighlights);
              setPane("home");
            }}
          >
            Editar Home
          </button>
        </section>
        <section className="studio-panel studio-chart">
          <h2>Contacto comercial</h2>
          <p>
            {settings.email} · {settings.phone}
          </p>
          <button onClick={() => setPane("contact")}>Editar contacto</button>
        </section>
        <section className="studio-panel studio-chart">
          <h2>Delivery a domicilio</h2>
          <p>
            Los pedidos demo conservan su información de entrega. Cobertura,
            tarifas y plazos siguen sujetos a confirmación comercial.
          </p>
        </section>
      </div>
      {pane && (
        <Editor
          title={
            pane === "home" ? "Configurar Inicio" : "Editar contacto comercial"
          }
          close={() => setPane(null)}
          side
          save={(values) => {
            commit((current) => {
              const patch =
                pane === "home"
                  ? {
                      hero: hero.map(
                        (id) =>
                          current.settings.hero.find(
                            (entry) => entry.id === id,
                          ) ?? { id },
                      ),
                      featured,
                      recipeHighlights: recipes,
                    }
                  : {
                      phone: field(values, "phone"),
                      email: field(values, "email"),
                      instagram: field(values, "instagram"),
                    };
              if (
                "instagram" in patch &&
                patch.instagram &&
                new URL(patch.instagram).protocol !== "https:"
              )
                throw Error("Usa una URL HTTPS para Instagram.");
              return {
                ...current,
                settings: { ...current.settings, ...patch },
              };
            }, "Configuración guardada");
          }}
        >
          {pane === "home" ? (
            <>
              <Ordered
                title="Carrusel"
                options={products}
                values={hero}
                change={setHero}
              />
              <Ordered
                title="Productos destacados"
                options={products}
                values={featured}
                change={setFeatured}
              />
              <Ordered
                title="Recetas destacadas"
                options={data.recipes}
                values={recipes}
                change={setRecipes}
              />
              <p>
                Las selecciones inactivas se mantienen configuradas. La tienda
                solo muestra las publicadas y, en el carrusel, con fotografía
                disponible.
              </p>
            </>
          ) : (
            <>
              <label>
                Teléfono comercial y WhatsApp
                <input
                  type="tel"
                  name="phone"
                  required
                  pattern="[+0-9 ()-]{7,25}"
                  defaultValue={settings.phone}
                />
              </label>
              <label>
                Correo comercial
                <input
                  type="email"
                  name="email"
                  required
                  defaultValue={settings.email}
                />
              </label>
              <label>
                Instagram
                <input
                  type="url"
                  name="instagram"
                  required
                  defaultValue={settings.instagram}
                />
              </label>
            </>
          )}
        </Editor>
      )}
    </>
  );
}
function Ordered({
  title,
  options,
  values,
  change,
}: {
  title: string;
  options: { id: string; title: string }[];
  values: string[];
  change: (ids: string[]) => void;
}) {
  const move = (from: number, to: number) => {
    const next = [...values];
    const [id] = next.splice(from, 1);
    next.splice(to, 0, id);
    change(next);
  };
  return (
    <fieldset>
      <legend>{title}</legend>
      <ol className="studio-ordered">
        {values.map((id, index) => (
          <li key={id}>
            <span>{options.find((entry) => entry.id === id)?.title ?? id}</span>
            <button
              type="button"
              disabled={index === 0}
              aria-label="Subir"
              onClick={() => move(index, index - 1)}
            >
              ↑
            </button>
            <button
              type="button"
              disabled={index === values.length - 1}
              aria-label="Bajar"
              onClick={() => move(index, index + 1)}
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => change(values.filter((value) => value !== id))}
            >
              Quitar
            </button>
          </li>
        ))}
      </ol>
      <label>
        Agregar a {title.toLowerCase()}
        <select
          value=""
          onChange={(event) => {
            if (event.target.value) change([...values, event.target.value]);
          }}
        >
          <option value="">Selecciona</option>
          {options
            .filter(({ id }) => !values.includes(id))
            .map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
        </select>
      </label>
    </fieldset>
  );
}
