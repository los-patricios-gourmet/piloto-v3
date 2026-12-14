import content from "./client-content.json";

export type Market = "pe" | "cl";
export type Offer = {
  id: string;
  label: string;
  price: number | null;
  unit: "unidad" | "kg" | "paquete" | "set" | "pieza";
  grams?: number;
  approximate?: boolean;
};
export const marketNames = { pe: "Perú", cl: "Chile" } as const;
export const isMarket = (value: string): value is Market =>
  value === "pe" || value === "cl";
const weights: Record<string, Record<string, number>> = {
  foie: { entero: 850, mitad: 450 },
  escalopas: { standard: 220 },
  magret: { standard: 400 },
};
export function assortment(market: Market) {
  return content.catalogOrder.flatMap((id) => {
    const product = content.products.find((item) => item.id === id);
    if (!product?.countries.includes(marketNames[market])) return [];
    const retail: { key?: string; label: string; price: number }[] =
      market === "cl"
        ? (content.chileRetailOffers[
            id as keyof typeof content.chileRetailOffers
          ] ?? [])
        : [];
    const offers: Offer[] = retail.map(({ key, label, price }) => {
      const offerId = key ?? "standard";
      const grams = id === "caviar" ? Number(key) : weights[id]?.[offerId];
      return {
        id: offerId,
        label,
        price,
        unit:
          key === "set"
            ? "set"
            : ["confit", "pollo", "escalopas"].includes(id)
              ? "paquete"
              : ["magret", "ahumado"].includes(id)
                ? "pieza"
                : "unidad",
        grams,
        approximate: !!grams && id !== "caviar",
      };
    });
    if (id === "caviar" && market === "pe")
      for (const grams of [15, 30, 50, 100])
        offers.push({
          id: String(grams),
          label: `Lata de ${grams} g`,
          price: null,
          unit: "unidad",
          grams,
        });
    if (id === "torchon")
      offers.push({
        id: "250",
        label: "Paquete de 250 g",
        price: null,
        unit: "paquete",
        grams: 250,
      });
    if (!offers.length)
      offers.push({
        id: "cotizacion",
        label: "Formato por confirmar · cantidad orientativa en kg",
        price: null,
        unit: "kg",
      });
    return [
      {
        ...product,
        title:
          id === "foie" && market === "cl"
            ? "Foie gras A"
            : [product.name, product.brand].filter(Boolean).join(" "),
        offers,
        stock: null,
        availability: id === "fresca" ? "Sujeta a temporada" : null,
      },
    ];
  });
}
export type Item = ReturnType<typeof assortment>[number];
export const findItem = (market: Market, id: string) =>
  assortment(market).find((item) => item.id === id);
const recipeItems: Record<string, string[]> = {
  "magret-frutos": ["magret"],
  "torchon-brioche": ["torchon"],
  "wagyu-ensalada": ["wagyu"],
  "trufa-pasta": ["fresca", "congelada"],
  "caviar-blinis": ["caviar"],
};
export const recipes = (market: Market) =>
  content.recipeLibrary
    .filter((recipe) => recipe.countries.includes(marketNames[market]))
    .map((recipe) => ({ ...recipe, products: recipeItems[recipe.id] ?? [] }));
export type Recipe = ReturnType<typeof recipes>[number];
export const guideFor = (id: string) =>
  content.gourmetGuides[id as keyof typeof content.gourmetGuides];
export const contacts = (market: Market) => ({
  phone: content.contactNumbers[marketNames[market]],
  email: "alastra@lospatriciosgourmet.com",
});
export const causes = (market: Market) =>
  content.causeOptions[marketNames[market]];
export const highlights = (market: Market) =>
  content.carouselIds[marketNames[market]].flatMap((id) => {
    const item = findItem(market, id);
    const gallery: Record<
      string,
      { image: string; alt: string; position: string; fit?: string }
    > = content.carouselVisuals[marketNames[market]];
    return item ? [{ item, visual: gallery[id] }] : [];
  });
export function priceText(market: Market, price: number | null) {
  return price === null
    ? "Consultar precio"
    : new Intl.NumberFormat(market === "pe" ? "es-PE" : "es-CL", {
        style: "currency",
        currency: market === "pe" ? "PEN" : "CLP",
        minimumFractionDigits: 0,
        maximumFractionDigits: market === "pe" ? 2 : 0,
      }).format(price);
}
export function minimumPrice(offers: Offer[]) {
  return offers.reduce<number | null>(
    (minimum, offer) =>
      offer.price === null
        ? minimum
        : minimum === null
          ? offer.price
          : Math.min(minimum, offer.price),
    null,
  );
}
export function startingPrice(market: Market, offers: Offer[]) {
  const minimum = minimumPrice(offers);
  return (
    (minimum !== null &&
    offers.some((offer) => offer.price !== null && offer.price !== minimum)
      ? "Desde "
      : "") + priceText(market, minimum)
  );
}
export function suggest(offer: Offer, guests: number, grams: number) {
  const total = guests * grams;
  const quantity = offer.grams
    ? Math.ceil(total / offer.grams)
    : offer.unit === "kg"
      ? Math.ceil(total / 10) / 100
      : null;
  return {
    total,
    quantity,
    estimate:
      quantity !== null && offer.price !== null
        ? Math.round(quantity * offer.price)
        : null,
  };
}
export function quantityFor(offer: Offer, quantity: number) {
  if (!Number.isFinite(quantity) || quantity <= 0) return 0;
  return offer.unit === "kg"
    ? Math.round(quantity * 100) / 100
    : Math.round(quantity);
}
export const instagram = "https://www.instagram.com/lospatriciosgourmet/";
