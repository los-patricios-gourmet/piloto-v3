"use client";
import Link from "@/components/route-motion";
import { Chapter } from "@/components/chapter";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { causes, marketNames, type Market } from "@/data/commerce";
import { useBasket } from "./basket";
import { useDemo } from "@/features/demo-store";
import {
  liveItem,
  publishedRecipes,
  productPath,
  recipePath,
} from "@/data/demo";
const nav = [
  ["Catálogo", "catalogo"],
  ["Recetas", "recetas"],
  ["Asesor gourmet", "asesor-gourmet"],
  ["Historia", "nosotros"],
];
export function Navigation({ market, logo }: { market: Market; logo: string }) {
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const { lines, open } = useBasket();
  const other = market === "pe" ? "cl" : "pe";
  const [, , section, slug] = path.split("/");
  const data = useDemo().data[other];
  const next =
    slug && section === "producto"
      ? liveItem(data, slug)
        ? productPath(other, slug)
        : `/${other}/catalogo`
      : slug && section === "recetas"
        ? publishedRecipes(data).some(({ id }) => id === slug)
          ? recipePath(other, slug)
          : `/${other}/recetas`
        : section === "carrito" || section === "checkout"
          ? `/${other}/catalogo`
          : path.replace(/^\/(pe|cl)(?=\/|$)/, `/${other}`);
  const count = lines.filter((line) => line.market === market).length;
  const reduced = useReducedMotion();
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu(false);
        document.getElementById("menu-toggle")?.focus();
      }
    }
    if (menu) window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [menu]);
  return (
    <header className="topbar">
      <Link
        href={`/${market}`}
        className="wordmark"
        aria-label="Los Patricios Gourmet, inicio"
      >
        <img src={logo} alt="Los Patricios Gourmet" width="160" height="57" />
      </Link>
      <nav className="desktop-nav" aria-label="Navegación principal">
        {nav.map(([label, route]) => (
          <Link
            key={route}
            aria-current={section === route ? "page" : undefined}
            href={`/${market}/${route}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="header-actions">
        <Link
          className="market-switch"
          href={next}
          role="switch"
          aria-label="Mercado Chile"
          aria-checked={market === "cl"}
          aria-describedby="market-switch-description"
          onKeyDown={(event) => {
            if (event.key !== " ") return;
            event.preventDefault();
            if (!event.repeat) event.currentTarget.click();
          }}
        >
          <span aria-hidden="true">Perú</span>
          <span aria-hidden="true">Chile</span>
        </Link>
        <span className="sr-only" id="market-switch-description">
          Comprando en {marketNames[market]}. Cambiar a {marketNames[other]}.
        </span>
        <button
          className="cart-action"
          aria-label={`Carrito, ${count} selecciones`}
          onClick={() => open(market)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path
              d="M4 8h16l-1.2 13H5.2L4 8ZM8 10V7a4 4 0 1 1 8 0v3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Carrito{" "}
          <motion.span
            key={count}
            initial={false}
            animate={{ scale: reduced || !count ? 1 : [1, 1.27, 1] }}
            aria-hidden="true"
          >
            {count}
          </motion.span>
        </button>
        <button
          id="menu-toggle"
          className="mobile-toggle"
          aria-controls="mobile-nav"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? "Cerrar" : "Menú"}
        </button>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Navegación móvil"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            {nav.map(([label, route]) => (
              <Link
                key={route}
                aria-current={section === route ? "page" : undefined}
                href={`/${market}/${route}`}
                onClick={() => setMenu(false)}
              >
                {label}
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
export function Contact({ market }: { market: Market }) {
  const { phone, email, instagram } = useDemo().data[market].settings;
  return (
    <div className="contact-links">
      <a href={`mailto:${email}`}>{email}</a>
      <a href={`tel:${phone.replaceAll(" ", "")}`}>{phone}</a>
      <a href={`https://wa.me/${phone.replace(/\D/g, "")}`}>WhatsApp</a>
      <a href={instagram}>Instagram</a>
    </div>
  );
}
export function Footer({ market, logo }: { market: Market; logo: string }) {
  return (
    <footer className="footer band">
      <div className="footer-layout">
        <Link className="wordmark" href={`/${market}`}>
          <img src={logo} alt="Los Patricios Gourmet" width="245" height="87" />
        </Link>
        <nav aria-label="Navegación secundaria">
          <p className="footer-heading">Explorar</p>
          <div className="footer-links">
            {nav.map(([label, route]) => (
              <Link key={route} href={`/${market}/${route}`}>
                {label}
              </Link>
            ))}
            <Link href={`/${market}/nosotros#solidaridad`}>
              Iniciativas solidarias
            </Link>
            <Link href="/admin-demo">Administración — Demo</Link>
          </div>
        </nav>
        <div>
          <Link
            className="footer-heading"
            href={`/${market}/nosotros#contacto`}
          >
            Contacto
          </Link>
          <Contact market={market} />
        </div>
      </div>
      <p className="copyright">
        © {new Date().getFullYear()} Los Patricios Gourmet. Todos los derechos
        reservados.
      </p>
    </footer>
  );
}
export function Causes({ market }: { market: Market }) {
  return (
    <div id="solidaridad">
      <Chapter kind="community" className="band">
        <h2>Compartir también es ayudar.</h2>
        <p>
          El aporte es voluntario y se hace directamente a cada organización.
        </p>
        <div className="cause-grid">
          {causes(market).map((cause) => (
            <article key={cause.name}>
              <h3>{cause.name}</h3>
              <p>{cause.description}</p>
              <a href={cause.url}>Conocer cómo ayudar</a>
            </article>
          ))}
        </div>
      </Chapter>
    </div>
  );
}
