import type { Metadata } from "next";
import { Catalog } from "@/components/catalog/catalog";
import { ButtonLink } from "@/components/ui/button";
import { CallBand } from "@/components/ui/call-band";
import { parseCatalogQuery } from "@/lib/catalog-query";
import { products } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Products",
  description: "Filter and compare modular data halls, power modules, coolant distribution units, row cooling, rear door heat exchangers and dry coolers.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const [all, raw] = await Promise.all([products.list(), searchParams]);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) if (typeof value === "string") params.set(key, value);
  const query = parseCatalogQuery(params, all.map((p) => p.slug));
  return (
    <div className="pt-[calc(var(--size-header)+0.75rem)] sm:pt-[calc(var(--size-header)+1.25rem)]">
      <Catalog key={params.toString()} products={all} initial={query} />
      <CallBand id="help-title" title="Not sure which product fits?" text="Send your load and your site. An engineer can then judge which system fits." still="modular-data-hall-exploded">
        <ButtonLink href="/design-review">Request a design review</ButtonLink>
      </CallBand>
    </div>
  );
}
