import { categories, coolingTypes, type Category, type CoolingType, type Product } from "./products.types";
import { rangeOf } from "./units";

export const capacityBands = {
  "under-100": { label: "Under 100 kW", min: 0, max: 100 },
  "100-500": { label: "100 to 500 kW", min: 100, max: 500 },
  "500-1500": { label: "500 to 1,500 kW", min: 500, max: 1500 },
  "over-1500": { label: "Over 1,500 kW", min: 1500, max: Infinity },
} as const;
export type CapacityBand = keyof typeof capacityBands;

export const MAX_COMPARE = 3;

export type CatalogQuery = {
  category: Category | null;
  cooling: CoolingType | null;
  capacity: CapacityBand | null;
  compare: readonly string[];
};

const pick = <T extends string>(value: string | null, allowed: Record<T, unknown>): T | null =>
  value !== null && Object.hasOwn(allowed, value) ? (value as T) : null;

/** Anything unknown in the URL is ignored, so an old or edited link still opens. */
export function parseCatalogQuery(params: URLSearchParams, slugs: readonly string[]): CatalogQuery {
  const compare = (params.get("compare") ?? "").split(",").filter((s) => slugs.includes(s));
  return {
    category: pick(params.get("category"), categories),
    cooling: pick(params.get("cooling"), coolingTypes),
    capacity: pick(params.get("capacity"), capacityBands),
    compare: [...new Set(compare)].slice(0, MAX_COMPARE),
  };
}

export function catalogHref(q: CatalogQuery): string {
  const params = new URLSearchParams();
  if (q.category) params.set("category", q.category);
  if (q.cooling) params.set("cooling", q.cooling);
  if (q.capacity) params.set("capacity", q.capacity);
  const search = params.toString();
  // Slugs are url safe. Appending by hand keeps the commas readable in a shared link.
  const compare = q.compare.length ? `${search ? "&" : ""}compare=${q.compare.join(",")}` : "";
  return search || compare ? `/products?${search}${compare}` : "/products";
}

export function filterProducts(products: readonly Product[], q: CatalogQuery): readonly Product[] {
  return products.filter((p) => {
    if (q.category && p.category !== q.category) return false;
    if (q.cooling && p.coolingType !== q.cooling) return false;
    if (q.capacity) {
      const band = capacityBands[q.capacity];
      const [min, max] = rangeOf(p.capacityRange);
      // The product fits when its range overlaps the band by more than a shared edge.
      if (max <= band.min || min >= band.max) return false;
    }
    return true;
  });
}
