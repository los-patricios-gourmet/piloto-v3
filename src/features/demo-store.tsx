"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  initialDemo,
  initialMarket,
  type DemoData,
  type MarketData,
} from "@/data/demo";
import type { Market } from "@/data/commerce";

const key = "lpg-commerce-v32";
type Change = (data: MarketData) => MarketData;
export interface DemoRepository {
  read(): DemoData;
  change(market: Market, apply: Change): DemoData;
}
export const browserRepository: DemoRepository = {
  read() {
    const raw = localStorage.getItem(key);
    if (!raw) return initialDemo;
    const { version, data } = JSON.parse(raw);
    if (
      version !== 1 ||
      !data ||
      !["pe", "cl"].every(
        (market) =>
          Array.isArray(data[market]?.products) &&
          Array.isArray(data[market]?.recipes) &&
          Array.isArray(data[market]?.transactions) &&
          data[market]?.settings,
      )
    ) {
      throw Error(
        "Los datos locales no se pueden leer. Restablece la demostración para continuar.",
      );
    }
    return data;
  },
  change(market, apply) {
    const previous = this.read();
    const data = { ...previous, [market]: apply(previous[market]) };
    localStorage.setItem(key, JSON.stringify({ version: 1, data }));
    return data;
  },
};

const Context = createContext<{
  data: DemoData;
  error: string;
  update(market: Market, apply: Change): void;
  reset(market: Market): void;
} | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(initialDemo);
  const [error, setError] = useState("");
  useEffect(() => {
    function sync() {
      try {
        setData(browserRepository.read());
        setError("");
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "No se pudo leer la demostración local.",
        );
      }
    }
    function storage(event: StorageEvent) {
      if (!event.key || event.key === key) sync();
    }
    sync();
    window.addEventListener("storage", storage);
    return () => window.removeEventListener("storage", storage);
  }, []);
  const value = useMemo(
    () => ({
      data,
      error,
      update(market: Market, apply: Change) {
        setData(browserRepository.change(market, apply));
        setError("");
      },
      reset(market: Market) {
        try {
          setData(
            browserRepository.change(market, () => initialMarket(market)),
          );
        } catch {
          const restored = { ...data, [market]: initialMarket(market) };
          localStorage.setItem(
            key,
            JSON.stringify({ version: 1, data: restored }),
          );
          setData(restored);
        }
        setError("");
      },
    }),
    [data, error],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw Error("Falta la fuente de datos del piloto.");
  return value;
}
