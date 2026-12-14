"use client";
import Link from "@/components/route-motion";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import { startingPrice, type Item, type Market } from "@/data/commerce";
import { productPath } from "@/data/demo";
import { Visual, type Photo } from "@/components/visual";

const OPENING_DURATION = 2800;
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
    document.documentElement.classList.add("brand-opening");
    const timeout = setTimeout(() => setVisible(false), OPENING_DURATION - 480);
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") setVisible(false);
    };
    window.addEventListener("keydown", dismiss);
    return () => {
      clearTimeout(timeout);
      document.documentElement.classList.remove("brand-opening");
      window.removeEventListener("keydown", dismiss);
    };
  }, []);
  return (
    <AnimatePresence
      onExitComplete={() =>
        document.documentElement.classList.remove("brand-opening")
      }
    >
      {visible && (
        <motion.div
          className="opening"
          onClick={() => setVisible(false)}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="opening-mark">
            <motion.img
              src={logo}
              alt=""
              initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
              animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
              transition={{ duration: 0.82, delay: 0.28 }}
            />
            <span>Chile · Perú</span>
            <button type="button" onClick={() => setVisible(false)}>
              Saltar introducción
            </button>
          </div>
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
function SlideContent({ children }: { children: React.ReactNode }) {
  const present = useIsPresent();
  return (
    <div
      className="slide-content"
      aria-hidden={!present || undefined}
      inert={!present || undefined}
    >
      {children}
    </div>
  );
}
export function Hero({ market, slides }: { market: Market; slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStart = useRef<number | null>(null);
  const reduced = useReducedMotion();
  const slide = slides[index % slides.length];
  function select(delta: number) {
    if (slides.length < 2) return;
    setDirection(delta);
    setIndex((current) => (current + delta + slides.length) % slides.length);
  }
  return (
    <section className="hero-v3" data-market={market}>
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
      <div
        className="hero-media"
        role="region"
        aria-label="Productos destacados"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          const end = event.changedTouches[0]?.clientX;
          if (start !== null && end !== undefined && Math.abs(end - start) > 45)
            select(end < start ? 1 : -1);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            select(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {!slide && (
          <Visual
            image={{ src: null, illustrative: false }}
            alt="Selección gourmet"
          />
        )}
        {slide && (
          <AnimatePresence custom={direction} initial={false}>
            <motion.div
              className="hero-frame"
              key={slide.item.id}
              custom={direction}
              variants={{
                in: (d: number) => ({
                  opacity: 0,
                  x: reduced ? 0 : d * 26,
                  clipPath: reduced
                    ? "none"
                    : d > 0
                      ? "inset(0 0 0 18%)"
                      : "inset(0 18% 0 0)",
                }),
                open: {
                  opacity: 1,
                  x: 0,
                  clipPath: "inset(0 0 0 0)",
                },
                out: (d: number) => ({ opacity: 0, x: reduced ? 0 : d * -18 }),
              }}
              initial="in"
              animate="open"
              exit="out"
              transition={{
                duration: reduced ? 0 : 0.46,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <SlideContent>
                <Visual
                  image={slide.image}
                  alt={slide.alt}
                  eager={index === 0}
                  fit={slide.fit}
                  position={slide.position}
                />
                <div className="hero-caption">
                  <div>
                    <Link href={productPath(market, slide.item.id)}>
                      {slide.item.title}
                    </Link>
                    <small>
                      {startingPrice(market, slide.item.offers)}
                      {slide.image.illustrative && <> · Imagen ilustrativa</>}
                    </small>
                  </div>
                </div>
              </SlideContent>
            </motion.div>
          </AnimatePresence>
        )}
        <div className="hero-controls" hidden={slides.length < 2}>
          <button aria-label="Foto anterior" onClick={() => select(-1)}>
            ←
          </button>
          <span aria-live="polite">
            {slides.length ? (index % slides.length) + 1 : 0} / {slides.length}
          </span>
          <button aria-label="Foto siguiente" onClick={() => select(1)}>
            →
          </button>
        </div>
      </div>
    </section>
  );
}
