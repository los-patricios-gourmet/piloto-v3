"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";

export const field = (data: FormData, key: string) =>
  String(data.get(key) ?? "").trim();
export const nullable = (data: FormData, key: string) =>
  field(data, key) === "" ? null : Number(field(data, key));
export const rows = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
export const date = (at: string) =>
  new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(at));
export type Column<T> = { title: string; cell: (row: T) => ReactNode };
export function Grid<T>({
  items,
  columns,
  identity,
  match,
  tools,
}: {
  items: T[];
  columns: Column<T>[];
  identity: (row: T) => string;
  match: (row: T) => string;
  tools?: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const filtered = items.filter((row) =>
    match(row).toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const current = Math.min(page, pages - 1);
  return (
    <section className="studio-panel">
      <div className="studio-tools">
        <label>
          Buscar{" "}
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
          />
        </label>
        {tools}
      </div>
      {filtered.length ? (
        <div className="studio-scroll">
          <table>
            <thead>
              <tr>
                {columns.map(({ title }) => (
                  <th key={title} scope="col">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(current * 8, current * 8 + 8).map((item) => (
                <tr key={identity(item)}>
                  {columns.map(({ title, cell }) => (
                    <td key={title}>
                      <span className="studio-mobile-label" aria-hidden="true">
                        {title}
                      </span>
                      <div>{cell(item)}</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="studio-empty">Sin resultados para esta vista.</p>
      )}
      <div className="studio-pages">
        <span>
          {filtered.length} registros · página {current + 1} de {pages}
        </span>
        <button disabled={current === 0} onClick={() => setPage(current - 1)}>
          Anterior
        </button>
        <button
          disabled={current + 1 === pages}
          onClick={() => setPage(current + 1)}
        >
          Siguiente
        </button>
      </div>
    </section>
  );
}

export function Editor({
  title,
  children,
  save,
  close,
  side = false,
  submit = "Guardar cambios",
}: {
  title: string;
  children: ReactNode;
  save?: (data: FormData) => void;
  close: () => void;
  side?: boolean;
  submit?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      save?.(new FormData(event.currentTarget));
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar.");
    }
  }
  return (
    <dialog
      ref={dialog}
      className={`studio-dialog ${side ? "studio-side" : ""}`}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" aria-label="Cerrar" onClick={close}>
          ×
        </button>
      </header>
      <form onSubmit={handleSubmit}>
        {children}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={close}>
            {save ? "Cancelar" : "Cerrar detalle"}
          </button>
          {save && <button className="studio-primary">{submit}</button>}
        </footer>
      </form>
    </dialog>
  );
}
export function Status({ children }: { children: ReactNode }) {
  return <span className="studio-status">{children}</span>;
}
