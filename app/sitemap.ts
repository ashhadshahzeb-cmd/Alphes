import type { MetadataRoute } from "next";
import { capabilities } from "@/lib/capabilities";
import { products } from "@/lib/cms";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const all = await products.list();
  return ["", "/products", ...all.map((p) => `/products/${p.slug}`), ...capabilities.map((c) => `/capabilities/${c.slug}`), "/technology", "/about", "/design-review"].map((path) => ({ url: `${site.url}${path}` }));
}
