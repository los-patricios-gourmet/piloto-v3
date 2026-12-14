import fs from "node:fs";
import path from "node:path";

const allowLocal = process.env.LP_LOCAL_PHOTOS === "1" && !process.env.VERCEL;
const fallback: Record<string, string> = {
  "caviar-lata": "caviar",
  "chica-caviar": "caviar",
  "foie-entero": "foie-gras",
  foie: "foie-gras",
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
      id: image,
      src,
      small: fs.existsSync(path.join(process.cwd(), "public", small))
        ? small
        : undefined,
      sourceWidth: 1500,
      illustrative: !image.startsWith("logo-"),
    };
  }
  const category = fallback[image];
  return {
    id: image,
    src: category ? `/images/${category}-review-1280.webp` : null,
    small: category ? `/images/${category}-review-640.webp` : undefined,
    sourceWidth: 1280,
    illustrative: true,
  };
}
export function logoAsset() {
  return (
    photo("logo-los-patricios").src ??
    "/brand/logo-horizontal-light-transparent.png"
  );
}
