"use client";

import { useState } from "react";
import type { Market, Offer } from "@/data/commerce";
import { priceText, startingPrice } from "@/data/commerce";
import {
  inventoryRecord,
  moveInventory,
  photoIds,
  slugify,
  stockKey,
  type MarketData,
  type Product,
  type ProductOffer,
} from "@/data/demo";
import { photo } from "@/data/photography";
import { Visual } from "@/components/visual";
import { Editor, Grid, Status, date, field, nullable } from "./ui";

export type ModuleProps = {
  market: Market;
  data: MarketData;
  commit: (
    change: (current: MarketData) => MarketData,
    message: string,
  ) => void;
};
export function PhotoOptions() {
  return (
    <>
      {photoIds.map((id) => (
        <option key={id} value={id}>
          {id}
        </option>
      ))}
    </>
  );
}
export function Products({ market, data, commit }: ModuleProps) {
  const [edit, setEdit] = useState<Product | "new" | null>(null);
  const [filter, setFilter] = useState("");
  const [state, setState] = useState("");
  const product = edit === "new" ? undefined : (edit ?? undefined);
  return (
    <>
      <Grid
        items={data.products.filter(
          (item) =>
            (!filter || item.categoryId === filter) &&
            (!state || item.active === (state === "active")),
        )}
        identity={(item) => item.id}
        match={(item) => item.title + " " + item.brand + " " + item.category}
        tools={
          <>
            <label>
              Categoría
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">Todas</option>
                {data.categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Estado
              <select value={state} onChange={(e) => setState(e.target.value)}>
                <option value="">Todos</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
            </label>
            <button className="studio-primary" onClick={() => setEdit("new")}>
              Nuevo producto
            </button>
          </>
        }
        columns={[
          {
            title: "Producto",
            cell: (item) => (
              <div className="studio-product">
                <div className="studio-thumb">
                  <Visual
                    image={photo(item.img)}
                    alt={item.title}
                    context="admin"
                  />
                </div>
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    {item.brand || "Sin marca"} ·{" "}
                    {item.origin === "client"
                      ? "Catálogo suministrado"
                      : "Demo"}
                  </small>
                </div>
              </div>
            ),
          },
          {
            title: "Categoría",
            cell: (item) =>
              data.categories.find(({ id }) => id === item.categoryId)?.name,
          },
          {
            title: "Precio",
            cell: (item) =>
              startingPrice(
                market,
                item.offers.filter(({ active }) => active !== false),
              ),
          },
          {
            title: "Estado",
            cell: (item) => (
              <Status>{item.active ? "Activo" : "Inactivo"}</Status>
            ),
          },
          {
            title: "Acción",
            cell: (item) => (
              <button onClick={() => setEdit(item)}>Editar {item.title}</button>
            ),
          },
        ]}
      />
      {edit && (
        <Editor
          title={product ? "Editar producto" : "Nuevo producto"}
          side
          close={() => setEdit(null)}
          save={(values) => {
            const title = field(values, "title"),
              id = product?.id || slugify(title),
              categoryId = field(values, "category");
            if (!title || !id || !categoryId)
              throw Error("Indica el nombre y la categoría.");
            const saved: Product = {
              ...product,
              id,
              title,
              name: title,
              brand: field(values, "brand"),
              categoryId,
              category:
                data.categories.find((entry) => entry.id === categoryId)
                  ?.name ?? "",
              img: field(values, "image"),
              desc: field(values, "desc"),
              detail: field(values, "detail"),
              use: field(values, "use"),
              availability: field(values, "availability") || null,
              countries: [market === "cl" ? "Chile" : "Perú"],
              stock: null,
              active: values.has("active"),
              offers: product?.offers ?? [],
              origin: product?.origin ?? "demo",
            };
            commit((latest) => {
              if (!product && latest.products.some((entry) => entry.id === id))
                throw Error("Ya existe un producto con ese identificador.");
              return {
                ...latest,
                products: product
                  ? latest.products.map((entry) =>
                      entry.id === id
                        ? { ...saved, offers: entry.offers }
                        : entry,
                    )
                  : [...latest.products, saved],
              };
            }, "Producto guardado");
          }}
        >
          <label>
            Nombre comercial
            <input
              name="title"
              defaultValue={product?.title}
              required
              maxLength={100}
            />
          </label>
          <label>
            Marca
            <input name="brand" defaultValue={product?.brand} maxLength={80} />
          </label>
          <label>
            Categoría
            <select name="category" required defaultValue={product?.categoryId}>
              <option value="">Selecciona</option>
              {data.categories
                .filter(
                  ({ active, id }) => active || id === product?.categoryId,
                )
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Descripción breve
            <textarea
              name="desc"
              defaultValue={product?.desc}
              required
              maxLength={190}
            />
          </label>
          <label>
            Descripción de ficha
            <textarea
              name="detail"
              defaultValue={product?.detail}
              maxLength={900}
            />
          </label>
          <label>
            Uso en la mesa
            <textarea name="use" defaultValue={product?.use} maxLength={500} />
          </label>
          <label>
            Disponibilidad
            <select
              name="availability"
              defaultValue={product?.availability ?? ""}
            >
              <option value="">Por confirmar</option>
              <option>Sujeta a temporada</option>
              <option>Disponible</option>
              <option>Agotado</option>
            </select>
          </label>
          <label>
            Fotografía
            <select name="image" defaultValue={product?.img ?? ""}>
              <option value="">Sin fotografía</option>
              {product?.img && !photoIds.includes(product.img) && (
                <option value={product.img}>
                  Referencia original pendiente
                </option>
              )}
              <PhotoOptions />
            </select>
          </label>
          <label className="studio-check">
            <input
              type="checkbox"
              name="active"
              defaultChecked={product?.active ?? true}
            />{" "}
            Visible en la tienda
          </label>
          <p>
            Las presentaciones, el stock y el orden de destacados se gestionan
            en sus secciones.
          </p>
        </Editor>
      )}
    </>
  );
}

export function Categories({ data, commit }: ModuleProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const category = data.categories.find(({ id }) => id === selected);
  return (
    <>
      <Grid
        items={data.categories}
        identity={({ id }) => id}
        match={({ name }) => name}
        tools={
          <button className="studio-primary" onClick={() => setSelected("")}>
            Nueva categoría
          </button>
        }
        columns={[
          { title: "Categoría", cell: ({ name }) => <strong>{name}</strong> },
          {
            title: "Productos vinculados",
            cell: ({ id }) =>
              data.products
                .filter(({ categoryId }) => categoryId === id)
                .map(({ title }) => title)
                .join(", ") || "Ninguno",
          },
          {
            title: "Visibilidad",
            cell: ({ active }) => (
              <Status>{active ? "Activa" : "Inactiva"}</Status>
            ),
          },
          {
            title: "Acción",
            cell: ({ id, name }) => (
              <button onClick={() => setSelected(id)}>Editar {name}</button>
            ),
          },
        ]}
      />
      {selected !== null && (
        <Editor
          title={category ? "Editar categoría" : "Nueva categoría"}
          close={() => setSelected(null)}
          save={(values) => {
            const name = field(values, "name"),
              id = category?.id || slugify(name);
            if (!id || !name) throw Error("Escribe un nombre válido.");
            const updated = { id, name, active: values.has("active") };
            commit((latest) => {
              if (
                latest.categories.some(
                  (entry) =>
                    (entry.id === id && !category) ||
                    (entry.id !== id &&
                      entry.name.toLowerCase() === name.toLowerCase()),
                )
              )
                throw Error("Ya existe esa categoría.");
              return {
                ...latest,
                categories: category
                  ? latest.categories.map((entry) =>
                      entry.id === id ? updated : entry,
                    )
                  : [...latest.categories, updated],
              };
            }, "Categoría guardada");
          }}
        >
          <label>
            Nombre
            <input
              name="name"
              defaultValue={category?.name}
              required
              maxLength={70}
            />
          </label>
          <label className="studio-check">
            <input
              name="active"
              type="checkbox"
              defaultChecked={category?.active ?? true}
            />{" "}
            Visible en la tienda
          </label>
          <p>
            Al desactivarla se ocultan sus productos sin perder las
            asociaciones.
          </p>
        </Editor>
      )}
    </>
  );
}

const variantRows = (data: MarketData) =>
  data.products.flatMap((product) =>
    product.offers.map((offer) => ({
      product,
      offer,
      key: stockKey(product.id, offer.id),
    })),
  );
const units: Offer["unit"][] = ["unidad", "kg", "paquete", "set", "pieza"];
export function Offers({ market, data, commit }: ModuleProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const entries = variantRows(data);
  const original = entries.find(({ key }) => key === selected);
  return (
    <>
      <Grid
        items={entries.filter(
          ({ product }) => !filter || product.id === filter,
        )}
        identity={({ key }) => key}
        match={({ product, offer }) => product.title + " " + offer.label}
        tools={
          <>
            <label>
              Producto
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">Todos</option>
                {data.products.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="studio-primary"
              disabled={!data.products.length}
              onClick={() => setSelected("")}
            >
              Nueva presentación
            </button>
          </>
        }
        columns={[
          { title: "Producto", cell: ({ product }) => product.title },
          { title: "Presentación", cell: ({ offer }) => offer.label },
          { title: "Unidad", cell: ({ offer }) => offer.unit },
          {
            title: "Precio",
            cell: ({ offer }) => priceText(market, offer.price),
          },
          {
            title: "Estado",
            cell: ({ offer }) => (
              <Status>
                {offer.active === false
                  ? "Inactiva"
                  : offer.price === null
                    ? "Por cotizar"
                    : "Activa"}
              </Status>
            ),
          },
          {
            title: "Acción",
            cell: ({ key, offer }) => (
              <button onClick={() => setSelected(key)}>
                Editar {offer.label}
              </button>
            ),
          },
        ]}
      />
      {selected !== null && (
        <Editor
          title={original ? "Editar presentación" : "Nueva presentación"}
          side
          close={() => setSelected(null)}
          save={(values) => {
            const productId = original?.product.id ?? field(values, "product");
            const label = field(values, "label"),
              id = original?.offer.id ?? slugify(label);
            const price = nullable(values, "price"),
              grams = nullable(values, "grams"),
              unit = field(values, "unit") as Offer["unit"];
            if (
              !id ||
              !label ||
              !units.includes(unit) ||
              (price !== null &&
                (!Number.isFinite(price) ||
                  price < 0 ||
                  (market === "cl" && !Number.isInteger(price)))) ||
              (grams !== null && (!Number.isInteger(grams) || grams <= 0))
            )
              throw Error("Revisa nombre, unidad, peso y precio.");
            const offer: ProductOffer = {
              id,
              label,
              unit,
              price,
              grams: grams ?? undefined,
              approximate: values.has("approx"),
              active: values.has("active"),
              image: field(values, "image") || undefined,
            };
            commit((latest) => {
              const product = latest.products.find(
                ({ id }) => id === productId,
              );
              if (
                !product ||
                (!original && product.offers.some((entry) => entry.id === id))
              )
                throw Error(
                  "El producto no existe o ya tiene esa presentación.",
                );
              return {
                ...latest,
                products: latest.products.map((entry) =>
                  entry.id !== productId
                    ? entry
                    : {
                        ...entry,
                        offers: original
                          ? entry.offers.map((item) =>
                              item.id === id ? offer : item,
                            )
                          : [...entry.offers, offer],
                      },
                ),
              };
            }, "Presentación guardada");
          }}
        >
          {original ? (
            <p>{original.product.title}</p>
          ) : (
            <label>
              Producto
              <select name="product" defaultValue={filter} required>
                <option value="">Selecciona</option>
                {data.products.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Presentación
            <input
              name="label"
              defaultValue={original?.offer.label}
              required
              maxLength={130}
            />
          </label>
          <label>
            Unidad
            <select name="unit" defaultValue={original?.offer.unit}>
              {units.map((unit) => (
                <option key={unit}>{unit}</option>
              ))}
            </select>
          </label>
          <label>
            Peso en gramos
            <input
              type="number"
              name="grams"
              min="1"
              defaultValue={original?.offer.grams}
            />
          </label>
          <label>
            Precio {market === "cl" ? "CLP" : "PEN"}
            <input
              name="price"
              type="number"
              min="0"
              step={market === "cl" ? "1" : "0.01"}
              defaultValue={original?.offer.price ?? ""}
            />
          </label>
          <p>
            Vacío significa cotización pendiente. Cero es un precio registrado.
          </p>
          <label>
            Fotografía de presentación
            <select name="image" defaultValue={original?.offer.image ?? ""}>
              <option value="">Usar fotografía del producto</option>
              <PhotoOptions />
            </select>
          </label>
          <label className="studio-check">
            <input
              type="checkbox"
              name="approx"
              defaultChecked={original?.offer.approximate}
            />{" "}
            Peso aproximado
          </label>
          <label className="studio-check">
            <input
              type="checkbox"
              name="active"
              defaultChecked={original?.offer.active !== false}
            />{" "}
            Presentación disponible
          </label>
        </Editor>
      )}
    </>
  );
}

export function InventoryPanel({ data, commit }: ModuleProps) {
  const [selected, setSelected] = useState("");
  const [filter, setFilter] = useState("");
  const entries = variantRows(data).map((entry) => ({
    ...entry,
    stock: inventoryRecord(data, entry.product.id, entry.offer.id),
  }));
  const active = entries.find(({ key }) => key === selected);
  return (
    <>
      <Grid
        items={entries.filter(
          ({ stock }) =>
            !filter ||
            (filter === "unknown" && stock.stock === null) ||
            (filter === "low" &&
              stock.stock !== null &&
              stock.stock <= stock.minimum) ||
            (filter === "empty" && stock.stock === 0),
        )}
        identity={({ key }) => key}
        match={({ offer, product }) => product.title + " " + offer.label}
        tools={
          <label>
            Existencias
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Todas</option>
              <option value="unknown">Por confirmar</option>
              <option value="low">Stock bajo</option>
              <option value="empty">Agotado</option>
            </select>
          </label>
        }
        columns={[
          { title: "Producto", cell: ({ product }) => product.title },
          { title: "Presentación", cell: ({ offer }) => offer.label },
          {
            title: "Stock",
            cell: ({ stock, offer }) =>
              stock.stock === null
                ? "Por confirmar"
                : `${stock.stock} ${offer.unit} · demo`,
          },
          {
            title: "Alerta",
            cell: ({ stock, product }) => (
              <Status>
                {stock.stock === 0
                  ? "Agotado"
                  : stock.stock !== null && stock.stock <= stock.minimum
                    ? "Stock bajo"
                    : product.availability || "Sin alerta"}
              </Status>
            ),
          },
          {
            title: "Acción",
            cell: ({ key, offer }) => (
              <button onClick={() => setSelected(key)}>
                Movimientos · {offer.label}
              </button>
            ),
          },
        ]}
      />
      {active && (
        <Editor
          title="Movimiento de inventario"
          side
          close={() => setSelected("")}
          save={(values) => {
            const kind = field(values, "kind"),
              amount = nullable(values, "amount"),
              minimum = nullable(values, "minimum");
            if (
              (kind !== "Ajuste" && kind !== "Entrada" && kind !== "Salida") ||
              amount === null ||
              minimum === null ||
              (active.offer.unit !== "kg" && !Number.isInteger(amount))
            )
              throw Error(
                "Selecciona una operación y una cantidad válida para la presentación.",
              );
            commit(
              (latest) => ({
                ...latest,
                inventory: {
                  ...latest.inventory,
                  [active.key]: moveInventory(
                    inventoryRecord(latest, active.product.id, active.offer.id),
                    kind,
                    amount,
                    minimum,
                    field(values, "note"),
                  ),
                },
              }),
              "Movimiento de inventario registrado",
            );
          }}
        >
          <p>
            {active.product.title} · {active.offer.label}. Existencias de
            demostración.
          </p>
          <label>
            Operación
            <select name="kind">
              <option>Ajuste</option>
              <option disabled={active.stock.stock === null}>Entrada</option>
              <option disabled={active.stock.stock === null}>Salida</option>
            </select>
          </label>
          <label>
            Cantidad
            <input
              name="amount"
              type="number"
              min="0"
              step={active.offer.unit === "kg" ? ".01" : "1"}
              required
            />
          </label>
          <label>
            Stock mínimo
            <input
              name="minimum"
              type="number"
              min="0"
              defaultValue={active.stock.minimum}
              required
            />
          </label>
          <label>
            Motivo
            <textarea name="note" required maxLength={140} />
          </label>
          <h3>Historial</h3>
          {active.stock.movements.length ? (
            <ol>
              {active.stock.movements.map((entry) => (
                <li key={entry.id}>
                  {date(entry.at)} · {entry.kind} · saldo {entry.balance} ·{" "}
                  {entry.note}
                </li>
              ))}
            </ol>
          ) : (
            <p>Sin movimientos.</p>
          )}
        </Editor>
      )}
    </>
  );
}
