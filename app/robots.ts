import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * Crawling stays allowed on the demo so that crawlers can read the noindex
 * header. Blocking them here would hide it. The sitemap is announced at launch.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, ...(site.indexable ? { sitemap: `${site.url}/sitemap.xml` } : {}) };
}
