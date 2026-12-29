import type { Quantity } from "./units";

export const categories = {
  "modular-data-centers": "Modular Data Centers",
  "advanced-cooling": "Advanced Cooling",
} as const;
export type Category = keyof typeof categories;

export const coolingTypes = {
  liquid: "Liquid",
  air: "Air",
  hybrid: "Liquid and air",
} as const;
export type CoolingType = keyof typeof coolingTypes;

export type ProductComponent = {
  /** Matches the part id in three/models, so labels and geometry stay linked. */
  readonly id: string;
  readonly name: string;
  readonly role: string;
};

export type SpecRow = { readonly label: string; readonly value: Quantity | string };
export type SpecGroup = { readonly title: string; readonly rows: readonly SpecRow[] };

export type Product = {
  readonly slug: string;
  readonly name: string;
  readonly category: Category;
  /** One line. Used in lists. */
  readonly purpose: string;
  readonly summary: string;
  readonly applications: readonly string[];
  readonly coolingType: CoolingType;
  readonly capacityLabel: string;
  readonly capacityRange: Quantity;
  readonly dimensions: { readonly width: Quantity; readonly depth: Quantity; readonly height: Quantity };
  readonly weight: Quantity;
  readonly powerInput: { readonly voltage: Quantity; readonly phases: 1 | 3; readonly frequency: string; readonly load?: Quantity };
  readonly operatingTemperature: Quantity;
  readonly redundancyOptions: readonly string[];
  readonly components: readonly ProductComponent[];
  readonly specGroups: readonly SpecGroup[];
  readonly downloads: readonly { readonly title: string; readonly availability: "on-request" }[];
  readonly relatedProducts: readonly string[];
  /** Longer engineering content. Optional, so a product works without it. */
  readonly detail?: {
    readonly operation: readonly { readonly title: string; readonly text: string }[];
    readonly siteNeeds: readonly { readonly topic: string; readonly question: string }[];
    readonly flowCalculator: boolean;
  };
  /** The four figures at the top of the product page. Lists show the first two. */
  readonly keyFigures: readonly [KeyFigure, KeyFigure, KeyFigure, KeyFigure];
  /** Shown after the key figures and before the full table. */
  readonly features: readonly { readonly title: string; readonly value: Quantity | string; readonly text: string }[];
  readonly isSampleData: boolean;
};

export type KeyFigure = { readonly label: string; readonly value: Quantity | string; readonly note?: string };
