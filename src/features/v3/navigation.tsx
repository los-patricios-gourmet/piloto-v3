"use client";
import Link from "next/link";
import { Chapter } from "@/components/chapter";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  causes,
  contacts,
  findItem,
  instagram,
  marketNames,
  recipes,
  type Market,
} from "@/data/commerce";
import { useBasket } from "./basket";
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
  const exists = slug
    ? section === "producto"
      ? !!findItem(other, slug)
      : section === "recetas" &&
        recipes(other).some((recipe) => recipe.id === slug)
    : true;
  const next =
    section === "carrito" || section === "checkout" || !exists
      ? `/${other}/${section === "recetas" ? "recetas" : "catalogo"}`
      : path.replace(/^\/(pe|cl)(?=\/|$)/, `/${other}`);
  const count = lines.filter((line) => line.market === market).length;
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
        <Link href={next} aria-label={`Cambiar a ${marketNames[other]}`}>
          {marketNames[market]} <span aria-hidden="true">→</span>{" "}
          {marketNames[other]}
        </Link>
        <button onClick={() => open(market)}>
          Carrito{" "}
          <motion.span
            key={count}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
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
  const { phone, email } = contacts(market);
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
      <Link className="wordmark" href="/">
        <img src={logo} alt="Los Patricios Gourmet" />
      </Link>
      <Contact market={market} />
      <div>
        <Link href={`/${market}/nosotros#solidaridad`}>
          Iniciativas solidarias
        </Link>
        <Link href="/admin-demo">Administración de demostración</Link>
      </div>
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
