"use client";

import { useState } from "react";
import Link from "@/components/route-motion";
import { useDemo } from "@/features/demo-store";
import { marketNames, type MarketData } from "@/data/demo";
import { type Market } from "@/data/commerce";
import { Categories, InventoryPanel, Offers, Products } from "./catalog";
import { Customers, Dashboard, Orders } from "./operations";
import { Photography, Recipes, Settings } from "./editorial";
import { Editor } from "./ui";

const modules = [
  [
    "dashboard",
    "Resumen",
    "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  ],
  ["products", "Productos", "M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10"],
  ["categories", "Categorías", "M3 6h7l2 3h9v11H3z"],
  ["offers", "Presentaciones y precios", "M3 4h9l9 9-8 8-10-10z M7 8h1"],
  ["inventory", "Inventario", "M3 4h18v5H3z M5 9v11h14V9 M9 13h6"],
  ["orders", "Pedidos", "M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5"],
  ["quotations", "Cotizaciones", "M3 4h18v12h-9l-5 4v-4H3z M7 8h10 M7 12h7"],
  [
    "customers",
    "Clientes",
    "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a8 6 0 0 1 16 0v2z",
  ],
  ["recipes", "Recetas", "M4 4h7v16H4z M11 4h9v16h-9z M7 9h1 M14 9h3 M14 13h3"],
  ["photos", "Fotografías", "M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5 M15 8h2"],
  [
    "settings",
    "Home y configuración",
    "M3 6h18 M3 12h18 M3 18h18 M8 4v4 M16 10v4 M10 16v4",
  ],
] as const;

const sections = [
  [0, 1, "Operaciones"],
  [1, 5, "Comercio"],
  [5, 8, "Relaciones"],
  [8, 11, "Contenido"],
] as const;
type Tab = (typeof modules)[number][0];

export function AdminStudio() {
  const [market, setMarket] = useState<Market>("cl");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [askReset, setAskReset] = useState(false);
  const { data, update, reset, error } = useDemo();
  const name = modules.find(([id]) => id === tab)?.[1];
  const props = {
    market,
    data: data[market],
    commit(change: (current: MarketData) => MarketData, message: string) {
      update(market, change);
      setFeedback(message);
    },
  };
  const panel = (() => {
    switch (tab) {
      case "dashboard":
        return <Dashboard {...props} />;
      case "products":
        return <Products {...props} />;
      case "categories":
        return <Categories {...props} />;
      case "offers":
        return <Offers {...props} />;
      case "inventory":
        return <InventoryPanel {...props} />;
      case "orders":
        return <Orders {...props} kind="order" />;
      case "quotations":
        return <Orders {...props} kind="quotation" />;
      case "customers":
        return <Customers {...props} />;
      case "recipes":
        return <Recipes {...props} />;
      case "photos":
        return <Photography {...props} />;
      case "settings":
        return <Settings {...props} />;
    }
  })();
  return (
    <div className="studio" data-collapsed={collapsed}>
      <aside className="studio-sidebar">
        <div className="studio-brand">
          <span aria-hidden="true">LP</span>
          <div>
            <strong>Los Patricios</strong>
            <small>Gourmet · Gestión</small>
          </div>
        </div>
        <button
          className="studio-toggle"
          type="button"
          aria-expanded={!collapsed}
          aria-controls="studio-navigation"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? "Expandir" : "Contraer"} menú
        </button>
        <nav aria-label="Módulos de administración" id="studio-navigation">
          {sections.map(([from, to, label]) => (
            <div className="studio-nav-group" key={label}>
              <small>{label}</small>
              {modules.slice(from, to).map(([id, label, path]) => (
                <button
                  key={id}
                  aria-current={tab === id ? "page" : undefined}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setFeedback("");
                  }}
                  aria-label={label}
                  title={label}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path
                      d={path}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <main className="studio-main" id="contenido">
        <header className="studio-top">
          <div>
            <p aria-label="Ruta de navegación">
              Administración <span aria-hidden="true">/</span> {name}
            </p>
            <Link href={`/${market}`}>Volver a la tienda ↗</Link>
          </div>
          <label>
            Mercado
            <select
              value={market}
              onChange={(event) => {
                setMarket(event.target.value as Market);
                setFeedback("");
              }}
            >
              <option value="cl">Chile · CLP</option>
              <option value="pe">Perú · PEN</option>
            </select>
          </label>
        </header>
        <div className="studio-heading">
          <div>
            <p className="studio-tag">
              ENTORNO DEMOSTRATIVO · {marketNames[market]}
            </p>
            <h1>{name}</h1>
            <p>
              Los cambios de este panel se guardan en el navegador y se reflejan
              en la tienda de esta demostración.
            </p>
          </div>
          <button onClick={() => setAskReset(true)}>Restablecer mercado</button>
        </div>
        {error && (
          <p className="studio-error" role="alert">
            {error}
          </p>
        )}
        <div className="studio-content" key={market + tab}>
          {panel}
        </div>
        <div aria-live="polite">
          {feedback && (
            <div className="studio-notice">
              {feedback}
              <button
                aria-label="Cerrar notificación"
                onClick={() => setFeedback("")}
              >
                ×
              </button>
            </div>
          )}
        </div>
        {askReset && (
          <Editor
            title="Restablecer datos del mercado"
            close={() => setAskReset(false)}
            submit="Restablecer datos"
            save={() => {
              reset(market);
              setFeedback("Datos iniciales restaurados");
            }}
          >
            <p>
              Se borrarán los cambios demostrativos, pedidos y cotizaciones de{" "}
              {marketNames[market]} de este navegador. ¿Deseas continuar?
            </p>
          </Editor>
        )}
      </main>
    </div>
  );
}
