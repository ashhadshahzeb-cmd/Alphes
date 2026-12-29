import type { Product } from "../products.types";

/** Pages depend on this interface and never on where the content lives. */
export interface ProductRepository {
  list(): Promise<readonly Product[]>;
  get(slug: string): Promise<Product | undefined>;
  related(product: Product): Promise<readonly Product[]>;
}
