// SHOP DATA. All prices, tags and option lists below are PLACEHOLDERS (priceVerified:false) —
// replace the `rate` values (₹ per sq ft) and option surcharges with the client's real price list before launch.
import { products, type Product } from "./products";

export const priceVerified = false;
export const MIN_BILLABLE_SQFT = 8; // small windows are billed at this minimum area
export const SIZE_LIMITS = { in: { min: 12, max: 144 }, cm: { min: 30, max: 366 } } as const;

export type Unit = "in" | "cm";
export type Swatch = { id: string; label: string; hex: string };
export type Option = { id: string; label: string; note?: string; mult?: number; add?: number };
export type Tag = "light-filtering" | "room-darkening" | "smart" | "natural" | "wide-windows" | "insulating" | "bespoke";
export const TAG_LABELS: Record<Tag, string> = {
  "light-filtering": "Light filtering",
  "room-darkening": "Room darkening",
  smart: "Smart & motorised",
  natural: "Natural materials",
  "wide-windows": "Wide windows",
  insulating: "Insulating",
  bespoke: "Bespoke",
};

const fabric: Swatch[] = [
  { id: "ivory", label: "Ivory", hex: "#F1EBDD" },
  { id: "sand", label: "Sand", hex: "#D8CAB2" },
  { id: "taupe", label: "Taupe", hex: "#B39A76" },
  { id: "mocha", label: "Mocha", hex: "#8C7A66" },
  { id: "espresso", label: "Espresso", hex: "#4B4138" },
  { id: "slate", label: "Slate", hex: "#8A8D8F" },
];
const wood: Swatch[] = [
  { id: "whitewash", label: "White wash", hex: "#E6DED0" },
  { id: "oak", label: "Natural oak", hex: "#C9A878" },
  { id: "honey", label: "Honey", hex: "#B8873E" },
  { id: "walnut", label: "Walnut", hex: "#7A5638" },
  { id: "ebony", label: "Ebony", hex: "#3E2C23" },
];

const opacity: Option[] = [
  { id: "filtering", label: "Light filtering", note: "Soft, diffused daylight" },
  { id: "darkening", label: "Room darkening", note: "Blocks most light", mult: 1.15 },
  { id: "blackout", label: "Blackout", note: "Blocks light almost fully", mult: 1.3 },
];
const manual: Option[] = [
  { id: "chain", label: "Chain", note: "Manual bead chain" },
  { id: "cordless", label: "Cordless", note: "Clean, child-safe lift", add: 650 },
];
const motor: Option[] = [
  { id: "remote", label: "Remote motor", note: "Handheld remote included", add: 3800 },
  { id: "smart", label: "Smart motor", note: "App & voice control", add: 6500 },
];

export type ShopMeta = {
  rate: number; tags: Tag[]; swatches: Swatch[]; controls: Option[];
  variantLabel?: string; variants?: Option[]; featured?: boolean;
};
const meta: Record<string, ShopMeta> = {
  "zebra-blinds": { rate: 380, tags: ["light-filtering"], swatches: fabric, controls: manual, featured: true },
  "roller-blinds": { rate: 260, tags: ["light-filtering", "room-darkening"], swatches: fabric, controls: manual, variantLabel: "Light control", variants: opacity },
  "vertical-blinds": { rate: 280, tags: ["wide-windows", "light-filtering"], swatches: fabric, controls: [{ id: "wand", label: "Wand", note: "Smooth tilt & traverse" }, ...manual.slice(1)], variantLabel: "Light control", variants: opacity },
  "honeycomb-blinds": { rate: 520, tags: ["insulating", "light-filtering"], swatches: fabric, controls: manual, variantLabel: "Light control", variants: opacity.slice(0, 2), featured: true },
  "cellular-blinds": { rate: 540, tags: ["insulating", "room-darkening"], swatches: fabric, controls: manual, variantLabel: "Light control", variants: opacity.slice(0, 2) },
  "roman-blinds": { rate: 650, tags: ["room-darkening", "bespoke"], swatches: fabric, controls: manual, variantLabel: "Lining", variants: [{ id: "standard", label: "Standard lining" }, { id: "blackout", label: "Blackout lining", mult: 1.2 }] },
  "wooden-blinds": { rate: 720, tags: ["natural"], swatches: wood, controls: [{ id: "cord", label: "Cord & tilt", note: "Classic operation" }, ...manual.slice(1)], featured: true },
  "triple-shade-blinds": { rate: 600, tags: ["light-filtering", "room-darkening"], swatches: fabric, controls: manual },
  "motorised-blinds": { rate: 900, tags: ["smart", "light-filtering"], swatches: fabric, controls: motor, variantLabel: "Light control", variants: opacity, featured: true },
  "customised-blinds": { rate: 800, tags: ["bespoke"], swatches: [...fabric, ...wood.slice(1, 3)], controls: [...manual, ...motor] },
};
export const getShop = (slug: string): ShopMeta => meta[slug];
export type ShopProduct = Product & ShopMeta;
export const shopProducts: ShopProduct[] = products.map((p) => ({ ...p, ...meta[p.slug] }));
export const allTags = Object.keys(TAG_LABELS) as Tag[];

export const rupee = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const sqft = (w: number, h: number, unit: Unit) => (unit === "in" ? (w * h) / 144 : (w * h) / 929.0304);

export function priceFor(slug: string, o: { w: number; h: number; unit: Unit; variantId?: string; controlId: string }) {
  const m = meta[slug];
  const area = sqft(o.w, o.h, o.unit);
  const billable = Math.max(area, MIN_BILLABLE_SQFT);
  const mult = m.variants?.find((v) => v.id === o.variantId)?.mult ?? 1;
  const add = m.controls.find((c) => c.id === o.controlId)?.add ?? 0;
  const base = Math.round(billable * m.rate * mult);
  return { area, billable, base, add, total: base + add };
}

export const validSize = (v: number, unit: Unit) => v >= SIZE_LIMITS[unit].min && v <= SIZE_LIMITS[unit].max;
