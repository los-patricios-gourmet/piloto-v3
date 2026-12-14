export type PhotoContext =
  | "catalog"
  | "home"
  | "hero"
  | "product"
  | "recipe"
  | "editorial"
  | "corporate"
  | "admin"
  | "brand";
export type PhotoFrame = {
  alt?: string;
  fit: "cover" | "contain";
  x: number;
  y: number;
  ratio?: "4 / 3" | "4 / 5" | "16 / 9" | "1 / 1";
};
const contained = new Set([
  "angus",
  "foie",
  "confit",
  "confit-plato",
  "pollo",
  "caviar",
  "chica-caviar",
  "cucharitas-nacar",
  "abridor-dorado-uraqi",
]);
export function initialFrame(id: string, context: PhotoContext): PhotoFrame {
  return {
    fit:
      context === "product" || context === "brand" || contained.has(id)
        ? "contain"
        : "cover",
    x: 50,
    y: id === "magret" ? 44 : id === "foie-entero" ? 57 : 50,
    ratio: context === "catalog" || context === "admin" ? "4 / 3" : undefined,
  };
}
