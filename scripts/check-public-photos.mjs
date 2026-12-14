import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(
  readFileSync(new URL("src/data/approved-photos.json", root)),
);
const publicDir = new URL("public/", root);
if (existsSync(new URL("client-local/", publicDir))) {
  throw new Error(
    "Mueve public/client-local fuera del directorio público antes de ejecutar Next.",
  );
}
const sources = new Set();
const ids = new Set();
for (const entry of manifest) {
  if (
    !/^[a-z0-9-]+$/.test(entry.id) ||
    ids.has(entry.id) ||
    !entry.authorizationReference?.trim() ||
    !entry.origin?.trim() ||
    !/^[a-f0-9]{64}$/.test(entry.sha256) ||
    !entry.contexts?.length ||
    !entry.associations?.length ||
    !(entry.height > 0 && entry.width > 0)
  ) {
    throw new Error(
      "Faltan datos de autorización, procedencia o encuadre en el manifiesto.",
    );
  }
  ids.add(entry.id);
  if (entry.permission === "public-website") {
    for (const src of [entry.src, entry.small].filter(Boolean)) {
      if (new URL(src).protocol !== "https:")
        throw new Error("El recurso web debe usar HTTPS.");
    }
    continue;
  }
  if (
    entry.permission !== "public-repository" ||
    !/^\/approved-media\/[a-z0-9-]+\.webp$/.test(entry.src)
  ) {
    throw new Error(
      "Solo los derivados WebP con autorización para Git pueden incluirse en public.",
    );
  }
  for (const src of [entry.src, entry.small].filter(Boolean)) {
    if (!/^\/approved-media\/[a-z0-9-]+\.webp$/.test(src))
      throw new Error("Ruta de fotografía inválida.");
    sources.add(src.slice(1));
    const bytes = readFileSync(new URL(src.slice(1), publicDir));
    if (
      src === entry.src &&
      createHash("sha256").update(bytes).digest("hex") !== entry.sha256
    ) {
      throw new Error(`El derivado autorizado cambió: ${src}`);
    }
  }
}
const media = new URL("approved-media/", publicDir);
if (existsSync(media)) {
  for (const name of readdirSync(media)) {
    if (!sources.has(`approved-media/${name}`))
      throw new Error(`Recurso sin registro: ${name}`);
  }
}
if (process.argv[2] === "--export" && existsSync(resolve("out/client-local"))) {
  throw new Error("El export contiene material de revisión local.");
}
console.log(`Fotografías aprobadas configuradas: ${ids.size}.`);
