import { LocalProductRepository } from "./local";
import type { ProductRepository } from "./repository";

/** The only place that picks a content source. Swap the class here to move to a CMS. */
export const products: ProductRepository = new LocalProductRepository();
export type { ProductRepository } from "./repository";
