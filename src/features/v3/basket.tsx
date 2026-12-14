"use client";
import Link from "@/components/route-motion";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { quantityFor, priceText, type Market } from "@/data/commerce";
import { useDemo } from "@/features/demo-store";
import {
  inventoryRecord,
  isAvailable,
  liveItem,
  productPath,
  type MarketData,
} from "@/data/demo";

type Line = { market: Market; id: string; offer: string; quantity: number };
type State = {
  lines: Line[];
  change: (line: Line, add?: boolean) => void;
  open: (market: Market) => void;
};
const Basket = createContext<State | null>(null);
const key = "lpg-cart-v3";
export function useBasket() {
  const state = useContext(Basket);
  if (!state) throw new Error("Carrito sin proveedor");
  return state;
}
export function resolvedLines(lines: Line[], market: Market, shop: MarketData) {
  return lines
    .filter((line) => line.market === market)
    .flatMap((line) => {
      const item = liveItem(shop, line.id);
      const offer = item?.offers.find((offer) => offer.id === line.offer);
      const stock = inventoryRecord(shop, line.id, line.offer).stock;
      return item &&
        offer &&
        isAvailable(shop, line.id, line.offer) &&
        (stock === null || stock >= line.quantity) &&
        quantityFor(offer, line.quantity)
        ? [{ ...line, item, variant: offer }]
        : [];
    });
}
export function BasketProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState<Market | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { data } = useDemo();
  useEffect(() => {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(data))
        setLines(
          data.filter(
            (line): line is Line =>
              line &&
              (line.market === "pe" || line.market === "cl") &&
              typeof line.id === "string" &&
              typeof line.offer === "string" &&
              typeof line.quantity === "number" &&
              Number.isFinite(line.quantity) &&
              line.quantity > 0,
          ),
        );
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(lines));
      } catch {}
  }, [ready, lines]);
  function change(line: Line, add = false) {
    const shop = data[line.market];
    const offer = liveItem(shop, line.id)?.offers.find(
      ({ id }) => id === line.offer,
    );
    if (
      line.quantity !== 0 &&
      (!offer || !isAvailable(shop, line.id, line.offer))
    )
      return;
    setLines((current) => {
      const match = (item: Line) =>
        item.market === line.market &&
        item.id === line.id &&
        item.offer === line.offer;
      const prior = current.find(match);
      const amount = line.quantity + (add ? (prior?.quantity ?? 0) : 0);
      const quantity = offer ? quantityFor(offer, amount) : 0;
      const available = inventoryRecord(shop, line.id, line.offer).stock;
      if (
        line.quantity !== 0 &&
        (!quantity || (available !== null && quantity > available))
      )
        return current;
      if (prior)
        return current.flatMap((item) =>
          match(item) ? (quantity ? [{ ...line, quantity }] : []) : [item],
        );
      return quantity ? [...current, { ...line, quantity }] : current;
    });
  }
  useEffect(() => {
    if (drawer && !dialog.current?.open) dialog.current?.showModal();
  }, [drawer]);
  function finish() {
    if (!drawer) dialog.current?.close();
  }
  return (
    <MotionConfig reducedMotion="user">
      <Basket.Provider value={{ lines, change, open: setDrawer }}>
        {children}
        <dialog
          className="drawer"
          ref={dialog}
          aria-label="Tu selección"
          onCancel={(event) => {
            event.preventDefault();
            setDrawer(null);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setDrawer(null);
          }}
        >
          <AnimatePresence onExitComplete={finish}>
            {drawer && (
              <motion.div
                className="drawer-inner"
                initial={{ x: "100%", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "100%", opacity: 0 }}
                transition={{ duration: 0.24 }}
              >
                <div className="drawer-heading">
                  <h2>Tu selección</h2>
                  <button
                    className="icon-button"
                    aria-label="Cerrar carrito"
                    onClick={() => setDrawer(null)}
                  >
                    ×
                  </button>
                </div>
                <BasketLines market={drawer} />
                <Link
                  className="button"
                  href={`/${drawer}/carrito`}
                  onClick={() => setDrawer(null)}
                >
                  Ver carrito
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </dialog>
      </Basket.Provider>
    </MotionConfig>
  );
}
export function BasketLines({ market }: { market: Market }) {
  const { lines, change } = useBasket();
  const current = useDemo().data[market];
  const entries = resolvedLines(lines, market, current);
  const invalid = lines.filter(
    (line) =>
      line.market === market &&
      !entries.some(
        (entry) => entry.id === line.id && entry.offer === line.offer,
      ),
  );
  return (
    <>
      {!entries.length && (
        <p>Tu selección está vacía. Explora el catálogo para empezar.</p>
      )}
      {invalid.length > 0 && (
        <div className="notice">
          <p>
            Algunas presentaciones cambiaron o superan la disponibilidad. Se
            excluyen del subtotal y de la solicitud.
          </p>
          {invalid.map((line) => (
            <button
              type="button"
              className="text-button"
              key={line.id + "/" + line.offer}
              onClick={() => change({ ...line, quantity: 0 })}
            >
              Quitar{" "}
              {current.products.find(({ id }) => id === line.id)?.title ??
                line.id}{" "}
              · {line.offer}
            </button>
          ))}
        </div>
      )}
      <ul className="basket-lines">
        <AnimatePresence initial={false}>
          {entries.map((line) => (
            <motion.li
              layout
              key={line.id + ":" + line.offer}
              exit={{ opacity: 0, x: 12 }}
            >
              <div>
                <Link href={productPath(market, line.id)}>
                  {line.item.title}
                </Link>
                <small>{line.variant.label}</small>
              </div>
              <strong>
                {priceText(
                  market,
                  line.variant.price === null
                    ? null
                    : line.quantity * line.variant.price,
                )}
              </strong>
              <label>
                Cantidad ({line.variant.unit}){" "}
                <input
                  key={line.quantity}
                  type="number"
                  step={line.variant.unit === "kg" ? ".01" : "1"}
                  min={line.variant.unit === "kg" ? ".01" : 1}
                  max={
                    inventoryRecord(current, line.id, line.offer).stock ??
                    undefined
                  }
                  defaultValue={line.quantity}
                  onBlur={(event) => {
                    if (
                      event.currentTarget.validity.valid &&
                      event.currentTarget.value
                    )
                      change({
                        ...line,
                        quantity: event.currentTarget.valueAsNumber,
                      });
                    else event.currentTarget.value = String(line.quantity);
                  }}
                />
              </label>
              <button
                className="text-button"
                onClick={() => change({ ...line, quantity: 0 })}
                aria-label={`Quitar ${line.item.title}`}
              >
                Quitar
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {entries.length > 0 && <BasketSummary market={market} />}
    </>
  );
}
export function BasketSummary({ market }: { market: Market }) {
  const { lines } = useBasket();
  const shop = useDemo().data[market];
  const entries = resolvedLines(lines, market, shop);
  const known = entries.filter((line) => line.variant.price !== null);
  const pending = entries.length - known.length;
  return (
    <div className="basket-summary" aria-live="polite">
      <span>Subtotal conocido</span>
      <strong>
        {known.length
          ? priceText(
              market,
              known.reduce(
                (total, line) =>
                  total + line.quantity * (line.variant.price ?? 0),
                0,
              ),
            )
          : "Sin importes confirmados"}
      </strong>
      {market === "cl" && known.length > 0 && (
        <small>
          IVA incluido · precios de referencia sujetos a confirmación.
        </small>
      )}
      {pending > 0 && (
        <small>
          {pending} {pending === 1 ? "línea por cotizar" : "líneas por cotizar"}
          . El subtotal no incluye estos importes ni el despacho.
        </small>
      )}
    </div>
  );
}
