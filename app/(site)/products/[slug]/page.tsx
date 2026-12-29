import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlowCalculator } from "@/components/product/flow-calculator";
import { ProductViewer } from "@/components/product/product-viewer";
import { SpecTable } from "@/components/product/spec-table";
import { ButtonLink } from "@/components/ui/button";
import { Still } from "@/components/ui/still";
import { SampleTag } from "@/components/ui/tag";
import { UnitSwitch, Value } from "@/components/ui/units";
import { products } from "@/lib/cms";
import { categories } from "@/lib/products.types";
import { JsonLd, productJsonLd } from "@/lib/structured-data";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await products.list()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await products.get((await params).slug);
  if (!product) return {};
  return { title: product.name, description: `${product.purpose} Components, specifications and applications.`, alternates: { canonical: `/products/${product.slug}` } };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await products.get((await params).slug);
  if (!product) notFound();
  const related = await products.related(product);
  const review = `/design-review?product=${product.slug}`;
  const { detail } = product;

  return (
    <div className="pt-(--size-header)">
      <JsonLd data={productJsonLd(product)} />
      <div className="sheet pt-6">
        <nav aria-label="Breadcrumb" className="text-note text-muted">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/products" className="link inline-flex min-h-6 items-center">Products</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/products?category=${product.category}`} className="link inline-flex min-h-6 items-center">{categories[product.category]}</Link></li>
          </ol>
        </nav>
        <div className="grid-12 items-center gap-y-6 pt-6 pb-8 lg:pb-10">
          <div className="col-span-12 lg:col-span-7">
            <h1 className="type-head text-[clamp(2.375rem,1.4rem+3.6vw,4.75rem)] leading-none">{product.name}</h1>
            <p className="mt-4 max-w-[40ch] text-lead">{product.purpose}</p>
            <ButtonLink href={review} className="mt-7">Request a design review</ButtonLink>
          </div>
          <Still name={`${product.slug}-closed`} alt={`${product.name}, closed.`} priority sizes="(min-width: 64rem) 40vw, 100vw" className="col-span-12 h-auto w-full rounded-panel bg-linear-to-b from-panel to-line/50 p-4 lg:col-span-5" />
        </div>
        <section aria-labelledby="figures" className="rounded-panel bg-accent px-5 lg:px-9">
          <div className="flex items-center justify-between gap-4 pt-5">
            <h2 id="figures" className="type-label">Key figures</h2>
            {product.isSampleData && <SampleTag />}
          </div>
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {product.keyFigures.map((f, i) => (
              <div key={f.label} className={`py-5 pr-4 ${i % 2 ? "border-l border-ink/25 pl-4 lg:pl-6" : i ? "lg:border-l lg:border-ink/25 lg:pl-6" : ""}`}>
                <dt className="text-note">{f.label}</dt>
                <dd className="type-head mt-1 text-[clamp(1.375rem,1rem+1.4vw,2.25rem)] leading-tight"><Value value={f.value} /></dd>
                {f.note && <dd className="mt-1 text-note">{f.note}</dd>}
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="features" className="sheet pt-(--space-section)">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="features" className="type-head text-heading">Features</h2>
          {product.isSampleData && <SampleTag />}
        </div>
        <p className="mt-4 max-w-[62ch] text-lead">{product.summary}</p>
        <dl className="mt-9 grid border-b border-line lg:grid-cols-2 lg:gap-x-(--space-column-gap)">
          {product.features.map((f) => (
            <div key={f.title} className="grid gap-x-6 gap-y-1 border-t border-line py-5 sm:grid-cols-2">
              <dt><span className="block text-muted">{f.title}</span><span className="type-title mt-0.5 block text-title"><Value value={f.value} /></span></dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="sheet pt-(--space-section)">
        <ProductViewer slug={product.slug} name={product.name} parts={product.components} />
      </div>

      {detail && (
        <section aria-labelledby="operation" className="sheet pt-(--space-section)">
          <h2 id="operation" className="type-head max-w-[16ch] text-heading">How it moves heat</h2>
          <ol className="mt-10 grid gap-x-(--space-column-gap) md:grid-cols-2">
            {detail.operation.map((o, i) => (
              <li key={o.title} className="grid grid-cols-[2.5rem_1fr] border-t border-ink pt-4 pb-9">
                <span aria-hidden="true" className="pt-0.5 font-mono">{i + 1}</span>
                <div>
                  <h3 className="type-title text-title">{o.title}</h3>
                  <p className="mt-2 max-w-[48ch]">{o.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="specs" className="mt-(--space-section) bg-panel">
        <div className="sheet section-y grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <h2 id="specs" className="type-head text-heading">Specifications</h2>
              <p className="mt-4 max-w-[40ch]">Values are samples for this concept. ALPHES must confirm each one before use.</p>
              <UnitSwitch className="mt-6" />
            </div>
          </div>
          <div className="col-span-12 lg:col-span-7"><SpecTable product={product} /></div>
        </div>
      </section>

      {detail?.flowCalculator && (
        <section aria-labelledby="flow" className="sheet pt-(--space-section)">
          <h2 id="flow" className="type-head text-heading">Coolant flow for your load</h2>
          <p className="mt-4 mb-8 max-w-[56ch] text-lead">A quick check on pipe and pump sizing, from basic physics.</p>
          <FlowCalculator />
        </section>
      )}

      <section aria-labelledby="applications" className="sheet section-y grid-12 gap-y-14">
        <div className="col-span-12 lg:col-span-6">
          <h2 id="applications" className="type-title text-title">Applications</h2>
          <ul className="mt-4 border-b border-line">
            {product.applications.map((a) => <li key={a} className="border-t border-line py-4 text-lead">{a}</li>)}
          </ul>
        </div>
        <div className="col-span-12 lg:col-span-6">
          <h2 className="type-title text-title">Documents</h2>
          <ul className="mt-4 border-b border-line">
            {product.downloads.map((d) => (
              <li key={d.title} className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line py-2.5">
                <span className="text-lead">{d.title}</span>
                <Link href={review} className="link inline-flex min-h-11 items-center font-medium">Available on request<span className="sr-only">: {d.title}</span></Link>
              </li>
            ))}
          </ul>
        </div>
        {detail && (
          <div className="col-span-12">
            <h2 className="type-title text-title">What we need to know about your site</h2>
            <dl className="mt-4 border-b border-line">
              {detail.siteNeeds.map((n) => (
                <div key={n.topic} className="grid gap-x-8 gap-y-1 border-t border-line py-4 md:grid-cols-[14rem_1fr]">
                  <dt className="font-semibold">{n.topic}</dt>
                  <dd>{n.question}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>

      <section aria-labelledby="related" className="border-t border-line bg-panel">
        <div className="sheet section-y">
          <h2 id="related" className="type-head text-heading">Works with</h2>
          <ul className="mt-8 border-t border-ink">
            {related.map((r) => (
              <li key={r.slug} className="group relative grid grid-cols-[7rem_1fr] items-center gap-x-6 border-b border-line py-4 md:grid-cols-[11rem_1fr_1fr]">
                <Still name={`${r.slug}-closed`} alt="" sizes="11rem" className="h-auto w-full" />
                <h3 className="type-title text-title"><Link href={`/products/${r.slug}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">{r.name}</Link></h3>
                <p className="col-start-2 mt-1 text-muted md:col-start-3 md:mt-0">{r.purpose}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="ask" className="bg-accent">
        <div className="sheet flex flex-wrap items-end justify-between gap-8 py-16 lg:py-20">
          <h2 id="ask" className="type-head max-w-[18ch] text-heading">Check the {product.name} against your load</h2>
          <ButtonLink href={review}>Request a design review</ButtonLink>
        </div>
      </section>
    </div>
  );
}
