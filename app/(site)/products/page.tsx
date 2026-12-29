import type { Metadata } from "next";
import { Catalog } from "@/components/catalog/catalog";
import { ButtonLink } from "@/components/ui/button";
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
    <div className="pt-(--size-header)">
      <Catalog key={params.toString()} products={all} initial={query} />
      <section aria-labelledby="help-title" className="px-3 pb-3 sm:px-5 sm:pb-5">
        <div className="mx-auto flex max-w-[calc(var(--container-sheet)-1.5rem)] flex-wrap items-end justify-between gap-8 rounded-panel bg-accent p-6 py-10 sm:p-10 lg:p-14">
          <div>
            <h2 id="help-title" className="type-head max-w-[16ch] text-heading">Not sure which product fits?</h2>
            <p className="mt-4 max-w-[46ch] text-lead">Send your load and your site. An engineer can then judge which system fits.</p>
          </div>
          <ButtonLink href="/design-review">Request a design review</ButtonLink>
        </div>
      </section>
    </div>
  );
}
