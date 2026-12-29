import type { Product } from "../products.types";
import { localProducts } from "./products.local";
import type { ProductRepository } from "./repository";

export class LocalProductRepository implements ProductRepository {
  async list() {
    return localProducts;
  }
  async get(slug: string) {
    return localProducts.find((p) => p.slug === slug);
  }
  async related(product: Product) {
    return product.relatedProducts.flatMap((slug) => localProducts.find((p) => p.slug === slug) ?? []);
  }
}
