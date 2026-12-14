"use client";

import { useState } from "react";
import { priceText } from "@/data/commerce";
import {
  inventoryRecord,
  liveItems,
  orderStatuses,
  quotationStatuses,
  type Transaction,
} from "@/data/demo";
import type { ModuleProps } from "./catalog";
import { Editor, Grid, Status, date, field, nullable } from "./ui";

const latestStatus = (entry: Transaction) =>
  entry.history.at(-1)?.status ?? "Pendiente";
const total = (entry: Transaction) =>
  entry.items.reduce(
    (sum, line) =>
      sum + (line.quotedPrice ?? line.unitPrice ?? 0) * line.quantity,
    0,
  );
const priced = (entry: Transaction) =>
  entry.items.some((line) => (line.quotedPrice ?? line.unitPrice) !== null);
export function Orders({
  market,
  data,
  commit,
  kind,
}: ModuleProps & { kind: Transaction["kind"] }) {
  const [id, setId] = useState("");
  const [filter, setFilter] = useState("");
  const statuses = kind === "order" ? orderStatuses : quotationStatuses;
  const entry = data.transactions.find((entry) => entry.id === id);
  const name = (id: string) =>
    data.customers.find((owner) => owner.id === id)?.name ?? "Cliente demo";
  const quotation = kind === "quotation";
  return (
    <>
      <Grid
        items={data.transactions.filter(
          (entry) =>
            entry.kind === kind && (!filter || latestStatus(entry) === filter),
        )}
        identity={({ id }) => id}
        match={(entry) =>
          entry.id +
          " " +
          name(entry.customer) +
          " " +
          entry.items.map((line) => line.product).join(" ")
        }
        tools={
          <label>
            Estado
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Todos</option>
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
        }
        columns={[
          { title: "Referencia", cell: ({ id }) => <strong>{id}</strong> },
          { title: "Fecha", cell: ({ at }) => date(at) },
          { title: "Cliente", cell: ({ customer }) => name(customer) },
          {
            title: "Importe",
            cell: (entry) =>
              priced(entry) ? priceText(market, total(entry)) : "Por cotizar",
          },
          {
            title: "Estado",
            cell: (entry) => <Status>{latestStatus(entry)}</Status>,
          },
          {
            title: "Acción",
            cell: ({ id }) => (
              <button onClick={() => setId(id)}>Abrir {id}</button>
            ),
          },
        ]}
      />
      {!data.transactions.some((entry) => entry.kind === kind) && (
        <p>
          Registra{" "}
          {quotation ? "una cotización" : "un pedido con precios confirmados"}{" "}
          desde el checkout de demostración de este mercado.
        </p>
      )}
      {entry && (
        <Editor
          title={`${quotation ? "Cotización" : "Pedido"} ${entry.id}`}
          side
          close={() => setId("")}
          save={(values) => {
            const status = statuses.find(
              (item) => item === field(values, "status"),
            );
            if (!status) throw Error("Selecciona un estado válido.");
            commit(
              (current) => ({
                ...current,
                transactions: current.transactions.map((record) => {
                  if (record.id !== id) return record;
                  const items = quotation
                    ? record.items.map((line, index) => {
                        const quotedPrice = nullable(values, `quote-${index}`);
                        if (
                          quotedPrice !== null &&
                          (!Number.isFinite(quotedPrice) || quotedPrice < 0)
                        )
                          throw Error("Revisa los importes cotizados.");
                        return { ...line, quotedPrice };
                      })
                    : record.items;
                  return {
                    ...record,
                    items,
                    note: field(values, "note"),
                    delivery: field(values, "delivery"),
                    history:
                      latestStatus(record) === status
                        ? record.history
                        : [
                            ...record.history,
                            { at: new Date().toISOString(), status },
                          ],
                  };
                }),
              }),
              "Transacción de demostración actualizada",
            );
          }}
        >
          <p>
            {name(entry.customer)} · {date(entry.at)} ·{" "}
            {market === "cl" ? "Chile" : "Perú"}
          </p>
          <ul className="studio-lines">
            {entry.items.map((line, index) => (
              <li key={index}>
                <strong>{line.product}</strong> · {line.variant} ·{" "}
                {line.quantity} {line.unit} ·{" "}
                {priceText(market, line.unitPrice)}
                {quotation && (
                  <label>
                    Precio cotizado por unidad{" "}
                    <input
                      name={`quote-${index}`}
                      type="number"
                      min="0"
                      step={market === "cl" ? "1" : ".01"}
                      defaultValue={line.quotedPrice ?? ""}
                    />
                  </label>
                )}
              </li>
            ))}
          </ul>
          <label>
            Estado
            <select name="status" defaultValue={latestStatus(entry)}>
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            Entrega de demostración
            <input
              name="delivery"
              maxLength={150}
              defaultValue={entry.delivery}
            />
          </label>
          <label>
            Observaciones ficticias
            <textarea name="note" maxLength={350} defaultValue={entry.note} />
          </label>
          <h3>Historial de estados</h3>
          <ol>
            {entry.history.map(({ at, status }, index) => (
              <li key={index}>
                {date(at)} · {status}
              </li>
            ))}
          </ol>
        </Editor>
      )}
    </>
  );
}
export function Customers({ data, market }: ModuleProps) {
  const [id, setId] = useState("");
  const [filter, setFilter] = useState("");
  const selected = data.customers.find((item) => item.id === id);
  const records = (id: string) =>
    data.transactions.filter((entry) => entry.customer === id);
  return (
    <>
      <Grid
        items={data.customers.filter(
          ({ id }) =>
            !filter || records(id).some(({ kind }) => kind === filter),
        )}
        identity={({ id }) => id}
        match={(entry) => entry.name + " " + entry.email}
        tools={
          <label>
            Actividad
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Toda</option>
              <option value="order">Con pedidos</option>
              <option value="quotation">Con cotizaciones</option>
            </select>
          </label>
        }
        columns={[
          { title: "Cliente demo", cell: ({ name }) => name },
          { title: "Contacto", cell: ({ email }) => email },
          {
            title: "Pedidos",
            cell: ({ id }) =>
              records(id).filter(({ kind }) => kind === "order").length,
          },
          {
            title: "Cotizaciones",
            cell: ({ id }) =>
              records(id).filter(({ kind }) => kind === "quotation").length,
          },
          {
            title: "Acción",
            cell: ({ id }) => (
              <button onClick={() => setId(id)}>Consultar historial</button>
            ),
          },
        ]}
      />
      {selected && (
        <Editor title={selected.name} close={() => setId("")} side>
          <p>
            {selected.email} {selected.phone}
          </p>
          <h3>Historial comercial de demostración</h3>
          <ul>
            {records(id).map((entry) => (
              <li key={entry.id}>
                {entry.id} · {date(entry.at)} · {latestStatus(entry)} ·{" "}
                {priced(entry)
                  ? priceText(market, total(entry))
                  : "Por cotizar"}
              </li>
            ))}
          </ul>
        </Editor>
      )}
    </>
  );
}

function Bars({
  title,
  values,
  format = String,
}: {
  title: string;
  values: [string, number][];
  format?: (n: number) => string;
}) {
  const max = Math.max(1, ...values.map(([, value]) => value));
  return (
    <section className="studio-panel studio-chart">
      <h2>{title}</h2>
      {values.some(([, value]) => value > 0) ? (
        <ul>
          {values.map(([name, value]) => (
            <li key={name}>
              <span>{name}</span>
              <meter aria-label={name} min={0} max={max} value={value} />
              <strong>{format(value)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p>Sin actividad en este periodo.</p>
      )}
    </section>
  );
}

export function Dashboard({ market, data }: ModuleProps) {
  const [days, setDays] = useState("30");
  const records = data.transactions.filter(
    ({ at }) =>
      days === "all" ||
      new Date(at).getTime() >= Date.now() - Number(days) * 86400000,
  );
  const orders = records.filter((entry) => entry.kind === "order");
  const sales = orders.filter((entry) =>
    ["Confirmado", "En preparación", "En despacho", "Entregado"].includes(
      latestStatus(entry),
    ),
  );
  const amount = sales.reduce((sum, entry) => sum + total(entry), 0);
  const products = liveItems(data);
  const alerts = products.flatMap((product) =>
    product.offers.flatMap((offer) => {
      const stock = inventoryRecord(data, product.id, offer.id);
      return stock.stock !== null && stock.stock <= stock.minimum
        ? [
            {
              label: product.title + " · " + offer.label,
              stock: stock.stock,
              key: product.id + "/" + offer.id,
            },
          ]
        : [];
    }),
  );
  const collect = (
    key: (entry: Transaction["items"][number]) => string,
    measure: (entry: Transaction["items"][number]) => number,
  ) => {
    const values = new Map<string, number>();
    for (const record of sales)
      for (const line of record.items) {
        const name = key(line);
        values.set(name, (values.get(name) ?? 0) + measure(line));
      }
    return [...values.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  };
  const daily = new Map<string, number>();
  for (const entry of [...sales].reverse()) {
    const day = entry.at.slice(0, 10);
    daily.set(day, (daily.get(day) ?? 0) + total(entry));
  }
  const currency = (value: number) => priceText(market, value);
  const metrics = [
    ["Ventas demo", currency(amount)],
    ["Pedidos", orders.length],
    [
      "Pedidos pendientes",
      orders.filter((entry) => latestStatus(entry) === "Pendiente").length,
    ],
    [
      "Cotizaciones pendientes",
      records.filter(
        (entry) =>
          entry.kind === "quotation" &&
          ["Pendiente", "En revisión"].includes(latestStatus(entry)),
      ).length,
    ],
    ["Ticket promedio", sales.length ? currency(amount / sales.length) : "—"],
    ["Clientes", new Set(records.map(({ customer }) => customer)).size],
    ["Productos activos", products.length],
    [
      "Sin precio confirmado",
      products.filter(
        ({ offers }) =>
          !offers.length || offers.some(({ price }) => price === null),
      ).length,
    ],
    ["Alertas de inventario", alerts.length],
  ];
  return (
    <>
      <div className="studio-tools">
        <label>
          Periodo
          <select value={days} onChange={(e) => setDays(e.target.value)}>
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="all">Todo el historial</option>
          </select>
        </label>
        <p>
          Los indicadores se calculan con las operaciones locales de este
          mercado.
        </p>
      </div>
      <div className="studio-metrics">
        {metrics.map(([name, value]) => (
          <article key={name}>
            <span>{name}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="studio-charts">
        <Bars
          title="Evolución de ventas"
          values={[...daily.entries()].slice(-14)}
          format={currency}
        />
        <Bars
          title="Pedidos por estado"
          values={orderStatuses.map((status) => [
            status,
            orders.filter((entry) => latestStatus(entry) === status).length,
          ])}
        />
        <Bars
          title="Ventas por categoría"
          values={collect(
            ({ category }) => category,
            ({ quantity, unitPrice }) => quantity * (unitPrice ?? 0),
          )}
          format={currency}
        />
        <Bars
          title="Productos más vendidos"
          values={collect(
            ({ product, unit }) => product + " · " + unit,
            ({ quantity }) => quantity,
          )}
        />
        <section className="studio-panel studio-chart">
          <h2>Alertas de inventario</h2>
          {alerts.length ? (
            <ul>
              {alerts.map(({ key, label, stock }) => (
                <li key={key}>
                  {label} <Status>{stock === 0 ? "Agotado" : stock}</Status>
                </li>
              ))}
            </ul>
          ) : (
            <p>Sin alertas de existencias registradas.</p>
          )}
        </section>
        <section className="studio-panel studio-chart">
          <h2>Actividad reciente</h2>
          {records.length ? (
            <ul>
              {records.slice(0, 5).map((entry) => (
                <li key={entry.id}>
                  <strong>{entry.id}</strong>
                  <span>{date(entry.at)}</span>
                  <Status>{latestStatus(entry)}</Status>
                </li>
              ))}
            </ul>
          ) : (
            <p>Las compras y cotizaciones simuladas aparecerán aquí.</p>
          )}
        </section>
      </div>
    </>
  );
}
