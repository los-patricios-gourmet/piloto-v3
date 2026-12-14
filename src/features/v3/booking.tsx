"use client";
import Link from "@/components/route-motion";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  guideFor,
  marketNames,
  priceText,
  suggest,
  type Item,
  type Market,
} from "@/data/commerce";
import { Counter } from "./editorial";
import { useDemo } from "@/features/demo-store";
import {
  createTransaction,
  isAvailable,
  publishedRecipes,
  recipePath,
} from "@/data/demo";
import { BasketLines, BasketSummary, resolvedLines, useBasket } from "./basket";

function StepHeading({
  step,
  children,
}: {
  step: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (step >= 0) ref.current?.focus();
  }, [step]);
  return (
    <h2 ref={ref} tabIndex={-1} className="step-heading">
      {children}
    </h2>
  );
}
export function CartPage({ market }: { market: Market }) {
  const { lines } = useBasket();
  const shop = useDemo().data[market];
  const hasItems = resolvedLines(lines, market, shop).length > 0;
  return (
    <main className="band narrow">
      <h1>Tu carrito</h1>
      <BasketLines market={market} />
      <div className="actions">
        {hasItems && (
          <Link className="button" href={`/${market}/checkout`}>
            Preparar solicitud
          </Link>
        )}
        <Link
          className={hasItems ? undefined : "button"}
          href={`/${market}/catalogo`}
        >
          {hasItems ? "Seguir explorando" : "Explorar catálogo"}
        </Link>
      </div>
    </main>
  );
}
export function Checkout({ market }: { market: Market }) {
  const { lines } = useBasket();
  const { data, update } = useDemo();
  const entries = resolvedLines(lines, market, data[market]);
  const [recorded, setRecorded] = useState(false);
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState({
    name: "",
    email: "",
    phone: "",
    delivery: "",
    note: "",
  });
  const [error, setError] = useState("");
  const contact = data[market].settings;
  function recordDemo() {
    try {
      update(market, (latest) => {
        const current = resolvedLines(lines, market, latest);
        if (
          current.length !==
          lines.filter((line) => line.market === market).length
        )
          throw Error(
            "Revisa la disponibilidad de tu carrito antes de registrar la demostración.",
          );
        const kind = current.some(({ variant }) => variant.price === null)
          ? "quotation"
          : "order";
        return createTransaction(
          latest,
          kind,
          current.map(({ item, variant, quantity }) => ({
            product: item.title,
            variant: variant.label,
            category: item.category,
            unit: variant.unit,
            unitPrice: variant.price,
            quantity,
          })),
        );
      });
      setRecorded(true);
      setError("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "No se pudo registrar la demostración.",
      );
    }
  }
  const request = [
    `Solicitud de Los Patricios Gourmet · ${marketNames[market]}`,
    ...entries.map(
      (line) =>
        `${line.quantity} ${line.variant.unit} · ${line.item.title} · ${line.variant.label} · ${priceText(market, line.variant.price === null ? null : line.quantity * line.variant.price)}`,
    ),
    `Nombre: ${details.name}`,
    `Correo: ${details.email}`,
    `Teléfono: ${details.phone}`,
    `Entrega: ${details.delivery}`,
    `Observaciones: ${details.note}`,
  ].join("\n");
  return (
    <main className="band narrow">
      <h1>Prepara tu solicitud</h1>
      <p>
        Demostración. Puedes revisar tu selección y abrir el canal comercial que
        prefieras.
      </p>
      {entries.length === 0 ? (
        <div className="notice">
          Agrega productos al carrito para continuar.{" "}
          <Link href={`/${market}/catalogo`}>Explorar catálogo</Link>
        </div>
      ) : (
        <>
          <ol className="steps">
            {["Contacto", "Entrega", "Revisión", "Solicitud preparada"].map(
              (label, index) => (
                <li
                  aria-current={step === index ? "step" : undefined}
                  key={label}
                >
                  {label}
                </li>
              ),
            )}
          </ol>
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {step < 3 ? (
                <form
                  className="flow-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (step === 1 && !details.delivery.trim()) {
                      setError(
                        "Indica dónde o cómo te gustaría recibir la selección.",
                      );
                      return;
                    }
                    setError("");
                    setStep(step + 1);
                  }}
                >
                  {step === 0 && (
                    <>
                      <StepHeading step={step - 1}>Tus datos</StepHeading>
                      <label>
                        Nombre
                        <input
                          autoComplete="name"
                          required
                          value={details.name}
                          onChange={(e) =>
                            setDetails({ ...details, name: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Correo
                        <input
                          type="email"
                          autoComplete="email"
                          required
                          value={details.email}
                          onChange={(e) =>
                            setDetails({ ...details, email: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Teléfono
                        <input
                          type="tel"
                          autoComplete="tel"
                          value={details.phone}
                          onChange={(e) =>
                            setDetails({ ...details, phone: e.target.value })
                          }
                        />
                      </label>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <StepHeading step={step}>Entrega</StepHeading>
                      <label>
                        Dirección o información de entrega
                        <textarea
                          required
                          maxLength={300}
                          value={details.delivery}
                          onChange={(e) =>
                            setDetails({ ...details, delivery: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Observaciones
                        <textarea
                          maxLength={400}
                          value={details.note}
                          onChange={(e) =>
                            setDetails({ ...details, note: e.target.value })
                          }
                        />
                      </label>
                      <p>
                        La modalidad y el importe del despacho se confirman con
                        el equipo comercial.
                      </p>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <StepHeading step={step}>Revisa tu selección</StepHeading>
                      <ul>
                        {entries.map((line) => (
                          <li key={line.id + line.offer}>
                            {line.quantity} × {line.item.title} ·{" "}
                            {line.variant.label}
                          </li>
                        ))}
                      </ul>
                      <BasketSummary market={market} />
                      <p>
                        {details.name} · {details.email}
                      </p>
                      <p>{details.delivery}</p>
                    </>
                  )}
                  {error && <p role="alert">{error}</p>}
                  <div className="actions">
                    {step > 0 && (
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => {
                          setStep(step - 1);
                          setError("");
                        }}
                      >
                        Volver
                      </button>
                    )}
                    <button className="button">
                      {step === 2 ? "Preparar solicitud" : "Continuar"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="notice" role="status">
                  <StepHeading step={step}>Solicitud preparada</StepHeading>
                  <p>
                    Revisa y envía el mensaje desde WhatsApp o tu aplicación de
                    correo. El equipo confirmará precios, disponibilidad y
                    entrega.
                  </p>
                  {error && <p role="alert">{error}</p>}
                  <p>
                    El registro demo usa un contacto ficticio y no envía la
                    solicitud.
                  </p>
                  <div className="actions">
                    <button
                      type="button"
                      className="button"
                      disabled={recorded}
                      onClick={recordDemo}
                    >
                      {recorded
                        ? "Demostración registrada"
                        : entries.some(({ variant }) => variant.price === null)
                          ? "Registrar cotización demo"
                          : "Registrar pedido demo"}
                    </button>
                    <a
                      className="button"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://wa.me/${contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent(request)}`}
                    >
                      Abrir WhatsApp
                    </a>
                    <a
                      href={`mailto:${contact.email}?subject=${encodeURIComponent("Solicitud Los Patricios Gourmet")}&body=${encodeURIComponent(request)}`}
                    >
                      Abrir correo
                    </a>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setStep(2)}
                    >
                      Editar
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </main>
  );
}
export function Advisor({ market, items }: { market: Market; items: Item[] }) {
  const [id, setId] = useState(items[0].id);
  const [occasion, setOccasion] = useState(0);
  const [guests, setGuests] = useState(4);
  const [grams, setGrams] = useState(guideFor(items[0].id).portions[0]);
  const [variant, setVariant] = useState(0);
  const [note, setNote] = useState("");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(false);
  const { change, open } = useBasket();
  const item = items.find((item) => item.id === id) ?? items[0];
  const shop = useDemo().data[market];
  const related = publishedRecipes(shop).filter((recipe) =>
    recipe.products.includes(item.id),
  );
  const guide = guideFor(item.id);
  const offer = item.offers[variant] ?? item.offers[0];
  const calculation = suggest(offer, guests, grams);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("producto");
    if (id && items.some((item) => item.id === id)) {
      const role = Number(params.get("ocasion"));
      const occasion = [0, 1, 2].includes(role) ? role : 0;
      const guests = Number(params.get("comensales"));
      setId(id);
      setOccasion(occasion);
      if (Number.isInteger(guests) && guests >= 1 && guests <= 200)
        setGuests(guests);
      setGrams(guideFor(id).portions[occasion]);
    }
  }, [items]);
  function choose(id: string, occasion: number) {
    setId(id);
    setOccasion(occasion);
    setGrams(guideFor(id).portions[occasion]);
    setVariant(0);
    setResult(false);
  }
  return (
    <main className="band advisor-page">
      <div className="advisor-intro">
        <p className="kicker">Planifica tu mesa</p>
        <h1>
          Asesor <em>gourmet</em>
        </h1>
        <p>Calcula cuánto servir y encuentra ideas para tu próxima ocasión.</p>
      </div>
      <div className="flow-form">
        <ol className="steps">
          <li aria-current={step === 0 ? "step" : undefined}>Ingrediente</li>
          <li aria-current={step === 1 ? "step" : undefined}>Porciones</li>
          <li aria-current={step === 2 ? "step" : undefined}>Recomendación</li>
        </ol>
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            <StepHeading step={step - 1}>
              {
                [
                  "Elige un ingrediente",
                  "Ajusta las porciones",
                  "Tu recomendación",
                ][step]
              }
            </StepHeading>
            {step < 2 ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(step + 1);
                  if (step === 1) setResult(true);
                }}
              >
                {step === 0 ? (
                  <>
                    <label>
                      Producto
                      <select
                        value={id}
                        onChange={(e) => choose(e.target.value, occasion)}
                      >
                        {items.map((item) => (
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
                        onChange={(e) => choose(id, Number(e.target.value))}
                      >
                        {[
                          "Aperitivo para compartir",
                          "Entrada",
                          "Plato principal",
                        ].map((label, index) => (
                          <option key={label} value={index}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : (
                  <>
                    <label>
                      Comensales
                      <input
                        type="number"
                        min="1"
                        max="200"
                        required
                        value={guests || ""}
                        onChange={(e) => setGuests(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      Gramos por persona
                      <input
                        type="number"
                        min="1"
                        max="1000"
                        required
                        value={grams || ""}
                        onChange={(e) => setGrams(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      Presentación
                      <select
                        value={variant}
                        onChange={(e) => setVariant(Number(e.target.value))}
                      >
                        {item.offers.map((offer, index) => (
                          <option key={offer.id} value={index}>
                            {offer.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Preferencias para tu consulta
                      <textarea
                        maxLength={1200}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </label>
                  </>
                )}
                <div className="actions">
                  {step > 0 && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setStep(step - 1)}
                    >
                      Volver
                    </button>
                  )}
                  <button className="button">
                    {step === 0 ? "Continuar" : "Calcular porciones"}
                  </button>
                </div>
              </form>
            ) : (
              result && (
                <div className="advisor-result">
                  <h2>
                    <Counter value={calculation.total} /> g
                  </h2>
                  <p>
                    {guests} comensales × {grams} g. {guide.basis}
                  </p>
                  {calculation.quantity !== null ? (
                    <p>
                      {calculation.quantity} {offer.unit} · {offer.label}
                      {offer.approximate ? " · peso aproximado" : ""}
                    </p>
                  ) : (
                    <p>
                      Confirma el peso de la presentación con el equipo
                      comercial.
                    </p>
                  )}
                  <p>
                    Importe estimado · {priceText(market, calculation.estimate)}
                  </p>
                  <p>
                    {guide.dish} {guide.sides}
                  </p>
                  {note && <p>Tu nota: {note}</p>}
                  {related.map((recipe) => (
                    <p key={recipe.id}>
                      <Link href={recipePath(market, recipe.id)}>
                        {recipe.title}
                      </Link>
                    </p>
                  ))}
                  <div className="actions">
                    {calculation.quantity !== null &&
                      isAvailable(shop, item.id, offer.id) && (
                        <button
                          className="button"
                          onClick={() => {
                            change(
                              {
                                market,
                                id,
                                offer: offer.id,
                                quantity: calculation.quantity!,
                              },
                              true,
                            );
                            open(market);
                          }}
                        >
                          Añadir recomendación
                        </button>
                      )}
                    <Link href={`/${market}/producto/${id}`}>Ver producto</Link>
                    <button className="text-button" onClick={() => setStep(1)}>
                      Ajustar porciones
                    </button>
                  </div>
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
