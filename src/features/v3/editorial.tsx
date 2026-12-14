"use client";
import Link from "@/components/route-motion";
import { recipePath } from "@/data/demo";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Chapter } from "@/components/chapter";
import { Visual, type Photo } from "@/components/visual";
import { guideFor, type Market, type Recipe } from "@/data/commerce";

export function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const from = useRef(0);
  useEffect(() => {
    if (!visible || !ref.current) return;
    const node = ref.current;
    if (reduced) {
      node.textContent = String(value);
      from.current = value;
      return;
    }
    const animation = animate(from.current, value, {
      duration: 0.48,
      ease: "easeOut",
      onUpdate(current) {
        node.textContent = Math.round(current).toLocaleString("es");
        from.current = current;
      },
    });
    return () => animation.stop();
  }, [visible, reduced, value]);
  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">
        {from.current === 0
          ? value
          : Math.round(from.current).toLocaleString("es")}
      </span>
    </>
  );
}
type Ingredient = { id: string; title: string };
export function TablePlanner({
  market,
  ingredients,
}: {
  market: Market;
  ingredients: Ingredient[];
}) {
  const [id, setId] = useState(ingredients[0].id);
  const [guestInput, setGuestInput] = useState("4");
  const [editedGuests, setEditedGuests] = useState(false);
  const guests = Number(guestInput);
  const validGuests = Number.isInteger(guests) && guests >= 1 && guests <= 200;
  const [occasion, setOccasion] = useState(0);
  const grams = guideFor(id).portions[occasion];
  const total = validGuests ? guests * grams : null;
  return (
    <Chapter kind="planner" className="planner band">
      <div>
        <p className="kicker">Asesor gourmet</p>
        <h2>
          ¿Cuánto necesitas <em>para tu mesa?</em>
        </h2>
        <p>Elige el ingrediente y la ocasión para estimar la cantidad.</p>
        <div className="planner-controls">
          <label>
            Ingrediente
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {ingredients.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ocasión
            <select
              value={occasion}
              onChange={(e) => setOccasion(Number(e.target.value))}
            >
              <option value={0}>Aperitivo</option>
              <option value={1}>Entrada</option>
              <option value={2}>Plato principal</option>
            </select>
          </label>
          <label>
            Comensales
            <input
              type="number"
              min={1}
              max={200}
              value={guestInput}
              aria-invalid={!validGuests}
              aria-describedby={!validGuests ? "planner-error" : undefined}
              onChange={(e) => {
                setGuestInput(e.target.value);
                setEditedGuests(true);
              }}
            />
          </label>
        </div>
        {editedGuests && !validGuests && (
          <p id="planner-error" className="planner-error" role="status">
            Introduce un número entero de 1 a 200 comensales.
          </p>
        )}
        {validGuests ? (
          <Link
            className="button gold"
            href={`/${market}/asesor-gourmet?producto=${id}&ocasion=${occasion}&comensales=${guests}`}
          >
            Continuar al asesor →
          </Link>
        ) : (
          <button className="button gold" disabled>
            Continuar al asesor →
          </button>
        )}
      </div>
      <div className="planner-result" aria-live="polite">
        <span>Cantidad orientativa</span>
        {total !== null ? (
          <>
            <strong>
              <Counter value={total} /> <em>g</em>
            </strong>
            <small>
              {guests} comensales × {grams} g por persona
            </small>
          </>
        ) : (
          <p>Indica cuántas personas se sentarán a la mesa.</p>
        )}
      </div>
    </Chapter>
  );
}
export function RecipeFeature({
  market,
  entries,
}: {
  market: Market;
  entries: { recipe: Recipe; image: Photo }[];
}) {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      entries.findIndex((entry) => entry.image.src),
    ),
  );
  const entry = entries[index];
  return (
    <Chapter kind="recipe" className="recipe-feature band">
      <div className="section-heading">
        <div>
          <p className="kicker">En la cocina</p>
          <h2>
            Ideas para <em>compartir.</em>
          </h2>
        </div>
        <Link className="text-button" href={`/${market}/recetas`}>
          Ver todas las recetas →
        </Link>
      </div>
      <div className="recipe-feature-body">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="recipe-spread"
            key={entry.recipe.id}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="recipe-cover">
              <Visual
                image={entry.image}
                context="recipe"
                alt={
                  entry.image.src ? entry.recipe.imageAlt : entry.recipe.title
                }
              />
            </div>
            <div className="recipe-words">
              <h3>{entry.recipe.title}</h3>
              <p>{entry.recipe.description}</p>
              <Link
                className="button"
                href={recipePath(market, entry.recipe.id)}
              >
                Leer receta →
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="recipe-tabs" aria-label="Recetas destacadas">
          {entries.map(({ recipe }, i) => (
            <button
              type="button"
              key={recipe.id}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {recipe.title}
            </button>
          ))}
        </div>
      </div>
    </Chapter>
  );
}
