import fs from "node:fs";
import path from "node:path";

const allowLocal = process.env.LP_LOCAL_PHOTOS === "1" && !process.env.VERCEL;
const fallback: Record<string, string> = {
  "caviar-lata": "caviar",
  "caviar-perlas": "caviar",
  "chica-caviar": "caviar",
  "foie-entero": "foie-gras",
  foie: "foie-gras",
  torchon: "foie-gras",
  "torchon-mesa": "foie-gras",
  trufa: "trufas",
  "trufa-congelada": "trufas",
  "trufa-pasta": "trufas",
  wagyu: "wagyu",
};
export function photo(image: string) {
  const src = `/client-local/${image}.webp`;
  if (allowLocal && fs.existsSync(path.join(process.cwd(), "public", src))) {
    const small = `/client-local/${image}-sm.webp`;
    return {
      src,
      small: fs.existsSync(path.join(process.cwd(), "public", small))
        ? small
        : undefined,
      illustrative: false,
    };
  }
  return {
    src: fallback[image] ? `/images/${fallback[image]}-piloto.png` : null,
    illustrative: true,
  };
}
export function logoAsset() {
  return (
    photo("logo-los-patricios").src ??
    "/brand/logo-horizontal-light-transparent.png"
  );
}
