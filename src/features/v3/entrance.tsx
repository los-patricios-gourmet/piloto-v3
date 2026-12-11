"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { priceText, type Item, type Market } from "@/data/commerce";
import { Visual, type Photo } from "@/components/visual";

export function Opening({ logo }: { logo: string }) {
  const [visible, setVisible] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (!started.current && sessionStorage.getItem("lpg-opening")) return;
      sessionStorage.setItem("lpg-opening", "1");
      started.current = true;
    } catch {
      return;
    }
    setVisible(true);
    const timeout = setTimeout(() => setVisible(false), 480);
    const dismiss = () => setVisible(false);
    window.addEventListener("keydown", dismiss, { once: true });
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("keydown", dismiss);
    };
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="opening"
          aria-hidden="true"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.img
            src={logo}
            alt=""
            initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 0.42 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export type Slide = {
  item: Item;
  image: Photo;
  alt: string;
  position?: string;
  fit?: string;
};
export function Hero({ market, slides }: { market: Market; slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const slide = slides[index];
  function select(delta: number) {
    setIndex((current) => (current + delta + slides.length) % slides.length);
  }
  return (
    <section className="hero-v3">
      <div className="hero-copy">
        <p className="kicker">
          Los Patricios Gourmet · {market === "pe" ? "Perú" : "Chile"}
        </p>
        <h1>
          <span>El gusto de</span>
          <em>reunirnos.</em>
        </h1>
        <p>
          {market === "pe"
            ? "Caviar Uraqi, foie gras, carnes y trufas para tu próxima mesa."
            : "Caviar Uraqi, foie gras y especialidades de pato para tu próxima mesa."}
        </p>
        <Link className="button gold" href={`/${market}/catalogo`}>
          Explorar la colección <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="hero-media">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="hero-frame"
            key={slide.item.id}
            initial={{ opacity: 0, scale: reduced ? 1 : 1.025 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.28 }}
          >
            <Visual
              image={slide.image}
              alt={slide.alt}
              eager={index === 0}
              fit={slide.fit}
              position={slide.position}
            />
            <div className="hero-caption">
              <div>
                <Link href={`/${market}/producto/${slide.item.id}`}>
                  {slide.item.title}
                </Link>
                <small>
                  {slide.item.offers[0].price === null
                    ? "Por cotizar"
                    : "Desde " + priceText(market, slide.item.offers[0].price)}
                </small>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="hero-controls">
          <button aria-label="Foto anterior" onClick={() => select(-1)}>
            ←
          </button>
          <span aria-live="polite">
            {index + 1} / {slides.length}
          </span>
          <button aria-label="Foto siguiente" onClick={() => select(1)}>
            →
          </button>
        </div>
      </div>
    </section>
  );
}
