import { categories, type Product } from "./products.types";
import { site } from "./site";

/** Only facts we have. No address, founding date, prices or ratings until ALPHES supplies them. */
export const organizationJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  description: site.description,
});

/** Sample specification values are left out on purpose. Search engines would read them as real. */
export const productJsonLd = (p: Product) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  description: p.summary,
  category: categories[p.category],
  url: `${site.url}/products/${p.slug}`,
  image: `${site.url}/stills/${p.slug}-closed.webp`,
  brand: { "@type": "Brand", name: site.name },
});

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
