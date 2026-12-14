import {
  assortment,
  contacts,
  highlights,
  instagram,
  marketNames,
  recipes,
  type Item,
  type Market,
  type Offer,
  type Recipe,
} from "./commerce";
import { approvedPhotos, photo } from "./photography";
import type { PhotoContext, PhotoFrame } from "./photo-frame";

export type ProductOffer = Offer & { active?: boolean; image?: string };
export type Product = Omit<Item, "offers"> & {
  active: boolean;
  categoryId: string;
  offers: ProductOffer[];
  origin: "client" | "demo";
};
export type Category = { id: string; name: string; active: boolean };
export type ManagedRecipe = Recipe & {
  active: boolean;
  servings: number | null;
};
export type FeaturedProduct = { id: string; image?: string };
export type StoreSettings = ReturnType<typeof contacts> & {
  instagram: string;
  featured: string[];
  hero: FeaturedProduct[];
  recipeHighlights: string[];
  storyImage: string;
  editorialImage: string;
};
export type InventoryMovement = {
  id: string;
  at: string;
  kind: "Entrada" | "Salida" | "Ajuste";
  delta: number | null;
  balance: number;
  note: string;
};
export type Inventory = {
  stock: number | null;
  minimum: number;
  movements: InventoryMovement[];
};
export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
};
export type TransactionItem = {
  product: string;
  variant: string;
  category: string;
  unit: Offer["unit"];
  quantity: number;
  unitPrice: number | null;
  quotedPrice?: number | null;
};
export const orderStatuses = [
  "Pendiente",
  "Confirmado",
  "En preparación",
  "En despacho",
  "Entregado",
  "Cancelado",
] as const;
export const quotationStatuses = [
  "Pendiente",
  "En revisión",
  "Cotizada",
  "Aceptada",
  "Rechazada",
  "Cerrada",
] as const;
export type Transaction = {
  id: string;
  at: string;
  customer: string;
  delivery: string;
  note: string;
  items: TransactionItem[];
  kind: "order" | "quotation";
  history: {
    at: string;
    status: (typeof orderStatuses | typeof quotationStatuses)[number];
  }[];
};
export type MarketData = {
  products: Product[];
  categories: Category[];
  recipes: ManagedRecipe[];
  inventory: Record<string, Inventory>;
  customers: Customer[];
  transactions: Transaction[];
  settings: StoreSettings;
  frames: Partial<Record<string, PhotoFrame>>;
};
export type DemoData = Record<Market, MarketData>;
export const marketCurrency = { pe: "PEN", cl: "CLP" } as const;
export const stockKey = (product: string, offer: string) =>
  `${product}/${offer}`;
export const frameKey = (photo: string, context: PhotoContext) =>
  `${photo}/${context}`;
export const inventoryRecord = (
  data: MarketData,
  product: string,
  offer: string,
): Inventory =>
  data.inventory[stockKey(product, offer)] ?? {
    stock: null,
    minimum: 4,
    movements: [],
  };
export const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function initialMarket(market: Market): MarketData {
  const items = assortment(market);
  return {
    products: items.map((item) => ({
      ...item,
      categoryId: slugify(item.category),
      active: true,
      origin: "client",
    })),
    categories: [...new Set(items.map((item) => item.category))].map(
      (name) => ({ id: slugify(name), name, active: true }),
    ),
    recipes: recipes(market).map((recipe) => ({
      ...recipe,
      active: true,
      servings: null,
    })),
    customers: [],
    transactions: [],
    inventory: {},
    frames: {},
    settings: {
      ...contacts(market),
      instagram,
      featured:
        market === "cl"
          ? ["caviar", "foie", "torchon"]
          : ["fresca", "wagyu", "caviar"],
      hero: highlights(market).map(({ item }) => ({ id: item.id })),
      recipeHighlights: recipes(market).map(({ id }) => id),
      storyImage: market === "cl" ? "torchon-mesa" : "trufa-pasta",
      editorialImage: market === "cl" ? "caviar-lata" : "trufa-pasta",
    },
  };
}
export const initialDemo: DemoData = {
  pe: initialMarket("pe"),
  cl: initialMarket("cl"),
};
export function liveItem(data: MarketData, id: string) {
  const product = data.products.find(
    (entry) => entry.active && entry.id === id,
  );
  const category = data.categories.find(
    (entry) => entry.id === product?.categoryId && entry.active,
  );
  if (!product || !category) return;
  const offers = product.offers.filter((offer) => offer.active !== false);
  return { ...product, category: category.name, offers };
}
export const liveItems = (data: MarketData) =>
  data.products.flatMap((product) => liveItem(data, product.id) ?? []);
export const isAvailable = (data: MarketData, id: string, offer: string) =>
  liveItem(data, id)?.availability !== "Agotado" &&
  !!liveItem(data, id)?.offers.some((entry) => entry.id === offer) &&
  inventoryRecord(data, id, offer).stock !== 0;
export const publishedRecipes = (data: MarketData) =>
  data.recipes.filter(({ active }) => active);
export function productPath(market: Market, id: string) {
  return initialDemo[market].products.some((entry) => entry.id === id)
    ? `/${market}/producto/${id}`
    : `/${market}/producto/demo?item=${encodeURIComponent(id)}`;
}
export function recipePath(market: Market, id: string) {
  return initialDemo[market].recipes.some((entry) => entry.id === id)
    ? `/${market}/recetas/${id}`
    : `/${market}/recetas/demo?item=${encodeURIComponent(id)}`;
}
export const photoIds = [
  ...new Set([
    ...Object.values(initialDemo).flatMap((data) => [
      ...data.products.map(({ img }) => img),
      ...data.recipes.map(({ image }) => image),
    ]),
    ...approvedPhotos.map(({ id }) => id),
    "caviar-perlas",
    "foie",
    "magret-plato",
    "confit-mesa",
    "torchon-mesa",
    "abridor-dorado-uraqi",
  ]),
].filter((id) => photo(id).src);
export function createTransaction(
  data: MarketData,
  kind: Transaction["kind"],
  items: TransactionItem[],
) {
  if (
    !items.length ||
    (kind === "order" && items.some(({ unitPrice }) => unitPrice === null))
  ) {
    throw Error("El pedido requiere un precio confirmado en todas las líneas.");
  }
  const at = new Date().toISOString();
  const customer: Customer = {
    id: "demo-web",
    name: "Cliente web de ejemplo",
    email: "cliente@example.invalid",
    phone: "",
  };
  const entry: Transaction = {
    id: `${kind === "order" ? "PED" : "COT"}-${crypto.randomUUID().slice(0, 8)}`,
    kind,
    at,
    items,
    customer: customer.id,
    delivery: "Entrega simulada a domicilio",
    note: "Solicitud de demostración",
    history: [{ at, status: "Pendiente" }],
  };
  return {
    ...data,
    customers: data.customers.some(({ id }) => id === customer.id)
      ? data.customers
      : [...data.customers, customer],
    transactions: [entry, ...data.transactions],
  };
}
export function moveInventory(
  current: Inventory,
  kind: InventoryMovement["kind"],
  amount: number,
  minimum: number,
  note: string,
): Inventory {
  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    !(Number.isInteger(minimum) && minimum >= 0) ||
    !note.trim()
  )
    throw Error("Indica una cantidad válida, stock mínimo y motivo.");
  if (current.stock === null && kind !== "Ajuste")
    throw Error("Confirma primero el saldo con un ajuste.");
  const before = current.stock ?? 0;
  const balance =
    Math.round(
      (kind === "Ajuste"
        ? amount
        : before + (kind === "Salida" ? -amount : amount)) * 100,
    ) / 100;
  if (balance < 0) throw Error("La salida supera las existencias registradas.");
  return {
    stock: balance,
    minimum,
    movements: [
      {
        id: crypto.randomUUID(),
        at: new Date().toISOString(),
        kind,
        delta: current.stock === null ? null : balance - before,
        balance,
        note,
      },
      ...current.movements,
    ],
  };
}
export { marketNames };
