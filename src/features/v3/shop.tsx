"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  marketNames,
  priceText,
  type Item,
  type Market,
} from "@/data/commerce";
import { Visual, type Photo } from "@/components/visual";
import { useBasket } from "./basket";

export type Card = { item: Item; image: Photo };
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function ItemCard({ market, card }: { market: Market; card: Card }) {
  const { item, image } = card;
  const { change, open } = useBasket();
  const offer = item.offers[0];
  const path = `/${market}/producto/${item.id}`;
  return (
    <article className="item-card">
      <Link className="item-photo" href={path} aria-label={`Ver ${item.title}`}>
        <Visual image={image} alt={item.title} />
      </Link>
      <p className="kicker">{item.category}</p>
      <h3>
        <Link href={path}>{item.title}</Link>
      </h3>
      <p>{item.desc}</p>
      <p className="item-price">
        {item.offers.length > 1 && offer.price !== null ? "Desde " : ""}
        {priceText(market, offer.price)}
      </p>
      <small>
        {item.offers.length > 1
          ? `${item.offers.length} presentaciones`
          : offer.label}
      </small>
      {item.offers.length === 1 && offer.price !== null ? (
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
          {offer.price === null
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
        Math.min(...a.item.offers.map((o) => o.price ?? Infinity)) -
        Math.min(...b.item.offers.map((o) => o.price ?? Infinity)),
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
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Caviar, trufa, magret…"
          />
        </label>
        <label>
          Ordenar
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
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
            onClick={() => setCategory(name)}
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
              setQuery("");
              setCategory("");
            }}
          >
            Limpiar filtros
          </button>
        </div>
      )}
      <div className="product-grid">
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
              <ItemCard market={market} card={card} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </main>
  );
}
export function ProductSelection({
  market,
  item,
  images,
}: {
  market: Market;
  item: Item;
  images: { image: Photo; alt: string }[];
}) {
  const [active, setActive] = useState(0);
  const [picture, setPicture] = useState(0);
  const [quantity, setQuantity] = useState("1");
  const { change, open } = useBasket();
  const offer = item.offers[active];
  return (
    <div className="product-detail">
      <div>
        <div className="detail-photo">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={picture}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <Visual {...images[picture]} eager />
            </motion.div>
          </AnimatePresence>
        </div>
        {images.length > 1 && (
          <div className="chips" aria-label="Galería">
            {images.map((image, index) => (
              <button
                key={image.alt}
                aria-pressed={picture === index}
                onClick={() => setPicture(index)}
              >
                Vista {index + 1}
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
        <form
          onSubmit={(event) => {
            event.preventDefault();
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
              {item.offers.map((option, index) => (
                <label
                  key={option.id}
                  className={index === active ? "chosen" : ""}
                >
                  <input
                    name="offer"
                    type="radio"
                    checked={active === index}
                    onChange={() => {
                      setActive(index);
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
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              required
            />
          </label>
          <button className="button">
            {offer.price === null ? "Añadir a cotización" : "Añadir al carrito"}
          </button>
        </form>
        <p className="photo-note">
          Imágenes de producto y preparación. Consulta la presentación exacta
          con el equipo comercial.
        </p>
        {item.id === "accesorios-caviar" && images[0].image.src && (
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
