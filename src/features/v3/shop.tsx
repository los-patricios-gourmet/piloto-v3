"use client";
import Link from "@/components/route-motion";
import { Chapter } from "@/components/chapter";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  marketNames,
  minimumPrice,
  startingPrice,
  priceText,
  type Item,
  type Market,
} from "@/data/commerce";
import { useDemo } from "@/features/demo-store";
import {
  frameKey,
  inventoryRecord,
  isAvailable,
  productPath,
  type ProductOffer,
} from "@/data/demo";
import type { PhotoFrame } from "@/data/photo-frame";
import { Visual, type Photo } from "@/components/visual";
import { useBasket } from "./basket";

export type Card = { item: Item; image: Photo };
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function ItemCard({
  market,
  card,
  catalogue = false,
}: {
  market: Market;
  card: Card;
  catalogue?: boolean;
}) {
  const { item, image } = card;
  const { change, open } = useBasket();
  const offer = item.offers[0];
  const shop = useDemo().data[market];
  const path = productPath(market, item.id);
  const context = catalogue ? "catalog" : "home";
  const frame = image.id ? shop.frames[frameKey(image.id, context)] : undefined;
  const available = item.offers.some(({ id }) =>
    isAvailable(shop, item.id, id),
  );
  return (
    <article className="item-card">
      <Link
        className="item-photo"
        href={path}
        aria-label={`Ver ${item.title}`}
        style={
          !catalogue && frame?.ratio ? { aspectRatio: frame.ratio } : undefined
        }
      >
        <Visual
          image={image}
          alt={item.title}
          context={context}
          frame={frame}
        />
      </Link>
      <p className="kicker">{item.category}</p>
      <h3>
        <Link href={path}>{item.title}</Link>
      </h3>
      <p>{item.desc}</p>
      <p className="item-price">{startingPrice(market, item.offers)}</p>
      {minimumPrice(item.offers) !== null &&
        item.offers.some((offer) => offer.price === null) && (
          <small>También hay formatos por cotizar</small>
        )}
      <small>
        {item.offers.length > 1
          ? `${item.offers.length} presentaciones`
          : (offer?.label ?? "Sin presentaciones publicadas")}
      </small>
      {!available ? (
        <Link className="text-button" href={path}>
          {offer ? "Consultar disponibilidad" : "Ver ficha"}
        </Link>
      ) : item.offers.length === 1 && offer?.price !== null ? (
        <button
          className="text-button"
          onClick={() => {
            change({ market, id: item.id, offer: offer.id, quantity: 1 }, true);
            open(market);
          }}
        >
          Añadir al carrito
        </button>
      ) : (
        <Link className="text-button" href={path}>
          {offer?.price === null
            ? "Ver opciones de cotización"
            : "Elegir presentación"}
        </Link>
      )}
    </article>
  );
}
export function Catalogue({
  market,
  cards,
}: {
  market: Market;
  cards: Card[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  useEffect(() => {
    function sync() {
      const params = new URLSearchParams(location.search);
      setQuery(params.get("q") ?? "");
      setCategory(params.get("categoria") ?? "");
      setSort(params.get("orden") ?? "");
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [market]);

  function filters(q: string, c: string, s: string, push = false) {
    setQuery(q);
    setCategory(c);
    setSort(s);
    const url = new URL(location.href);
    for (const [key, value] of [
      ["q", q],
      ["categoria", c],
      ["orden", s],
    ]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) {
      if (push) history.pushState(null, "", url);
      else history.replaceState(null, "", url);
    }
  }
  const categories = [...new Set(cards.map((card) => card.item.category))];
  const result = cards.filter(
    ({ item }) =>
      (!category || item.category === category) &&
      normalize(item.title + " " + item.category + " " + item.desc).includes(
        normalize(query.trim()),
      ),
  );
  if (sort === "name")
    result.sort((a, b) => a.item.title.localeCompare(b.item.title, "es"));
  if (sort === "price")
    result.sort(
      (a, b) =>
        (minimumPrice(a.item.offers) ?? Infinity) -
        (minimumPrice(b.item.offers) ?? Infinity),
    );
  return (
    <main className="band catalogue">
      <div className="page-heading">
        <p className="kicker">{marketNames[market]}</p>
        <h1>La colección</h1>
        <p>Explora lo que puedes comprar o cotizar en tu mercado.</p>
      </div>
      <div className="filters">
        <label>
          Buscar productos
          <input
            type="search"
            value={query}
            onChange={(event) => filters(event.target.value, category, sort)}
            placeholder="Caviar, trufa, magret…"
          />
        </label>
        <label>
          Ordenar
          <select
            value={sort}
            onChange={(event) =>
              filters(query, category, event.target.value, true)
            }
          >
            <option value="">Selección</option>
            <option value="name">Nombre</option>
            <option value="price">Precio conocido</option>
          </select>
        </label>
      </div>
      <div className="chips" aria-label="Categorías">
        {["", ...categories].map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={category === name}
            onClick={() => filters(query, name, sort, true)}
          >
            {name || "Todo"}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {result.length} {result.length === 1 ? "producto" : "productos"}
      </p>
      {!result.length && (
        <div className="notice">
          No encontramos productos con estos filtros.{" "}
          <button
            className="text-button"
            onClick={() => {
              filters("", "", "", true);
            }}
          >
            Limpiar filtros
          </button>
        </div>
      )}
      <Chapter kind="list" className="product-grid">
        <AnimatePresence initial={false}>
          {result.map((card) => (
            <motion.div
              key={card.item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <ItemCard market={market} card={card} catalogue />
            </motion.div>
          ))}
        </AnimatePresence>
      </Chapter>
    </main>
  );
}
export function ProductSelection({
  market,
  item,
  images,
}: {
  market: Market;
  item: Omit<Item, "offers"> & { offers: ProductOffer[] };
  images: { image: Photo; alt: string; frame?: PhotoFrame }[];
}) {
  const [active, setActive] = useState(item.offers[0]?.id);
  const [picture, setPicture] = useState(0);
  const [quantity, setQuantity] = useState("1");
  const { change, open } = useBasket();
  const shop = useDemo().data[market];
  const offer = item.offers.find(({ id }) => id === active) ?? item.offers[0];
  const available = !!offer && isAvailable(shop, item.id, offer.id);
  const stock = offer ? inventoryRecord(shop, item.id, offer.id).stock : null;
  const selected = images[picture] ?? images[0];
  const aspectRatio = selected.frame?.ratio ?? selected.image.frame?.ratio;
  return (
    <div className="product-detail">
      <div>
        <Chapter kind="details" className="detail-photo">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={picture}
              style={aspectRatio ? { aspectRatio, height: "auto" } : undefined}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <Visual {...selected} context="product" eager />
            </motion.div>
          </AnimatePresence>
        </Chapter>
        {images.length > 1 && (
          <div className="chips gallery-choices" aria-label="Galería">
            {images.map((image, index) => (
              <button
                key={image.alt}
                aria-pressed={picture === index}
                onClick={() => setPicture(index)}
              >
                {image.alt}
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        <p className="kicker">
          {item.category} · {marketNames[market]}
        </p>
        <h1>{item.title}</h1>
        <p>{item.detail}</p>
        {item.availability && <p>{item.availability}</p>}
        {offer ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!available) return;
              change(
                {
                  market,
                  id: item.id,
                  offer: offer.id,
                  quantity: Number(quantity),
                },
                true,
              );
              open(market);
            }}
          >
            <fieldset>
              <legend>Presentación</legend>
              <div className="variants">
                {item.offers.map((option) => (
                  <label
                    key={option.id}
                    className={option.id === offer.id ? "chosen" : ""}
                  >
                    <input
                      name="offer"
                      type="radio"
                      checked={offer.id === option.id}
                      onChange={() => {
                        setActive(option.id);
                        setPicture(
                          Math.max(
                            0,
                            images.findIndex(
                              ({ image }) => image.id === option.image,
                            ),
                          ),
                        );
                        setQuantity("1");
                      }}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="product-price" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.strong
                  key={offer.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {priceText(market, offer.price)}
                </motion.strong>
              </AnimatePresence>
              {market === "cl" && offer.price !== null && (
                <small>IVA incluido · vigencia por confirmar</small>
              )}
            </div>
            <label>
              Cantidad ({offer.unit})
              <input
                type="number"
                step={offer.unit === "kg" ? ".01" : "1"}
                min={offer.unit === "kg" ? ".01" : 1}
                max={stock ?? undefined}
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </label>
            {stock !== null && (
              <p>
                {stock
                  ? `Stock de demostración: ${stock} ${offer.unit}`
                  : "Presentación agotada"}
              </p>
            )}
            <button className="button" disabled={!available}>
              {offer.price === null
                ? "Añadir a cotización"
                : "Añadir al carrito"}
            </button>
          </form>
        ) : (
          <p>Este producto aún no tiene presentaciones publicadas.</p>
        )}
        <p className="photo-note">
          Imágenes de producto y preparación. Consulta la presentación exacta
          con el equipo comercial.
        </p>
        {selected.image.id === "cucharitas-nacar-wikimedia" &&
          selected.image.src && (
            <p className="photo-note">
              <a href="https://commons.wikimedia.org/wiki/File:Caviar_spoon_black.jpg">
                Cucharita de nácar, THOR con recorte de Saibo
              </a>
              {" · "}
              <a href="https://creativecommons.org/licenses/by/2.0/">
                CC BY 2.0
              </a>{" "}
              · tamaño ajustado.
            </p>
          )}
      </div>
    </div>
  );
}
