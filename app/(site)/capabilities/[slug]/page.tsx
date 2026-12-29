import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { Pending } from "@/components/ui/pending";
import { Still } from "@/components/ui/still";
import { DraftTag } from "@/components/ui/tag";
import { capabilities } from "@/lib/capabilities";

export const dynamicParams = false;
export const generateStaticParams = () => capabilities.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/capabilities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = capabilities.find((x) => x.slug === slug);
  return c ? { title: c.name, description: c.tagline, alternates: { canonical: `/capabilities/${slug}` } } : {};
}

export default async function CapabilityPage({ params }: PageProps<"/capabilities/[slug]">) {
  const { slug } = await params;
  const at = capabilities.findIndex((x) => x.slug === slug);
  const c = capabilities[at];
  if (!c) notFound();
  const next = capabilities[(at + 1) % capabilities.length]!;
  return (
    <div className="pt-(--size-header)">
      <section>
        <div className="sheet grid-12 items-center gap-y-8 py-[clamp(2.5rem,5vw,5rem)]">
          <div className="col-span-12 lg:col-span-6">
            <h1 className="type-head text-display">{c.name}</h1>
            <p className="mt-5 max-w-[40ch] text-lead">{c.tagline}</p>
            <ButtonLink href="/design-review" className="mt-8">Request a design review</ButtonLink>
          </div>
          <Still name={c.still} alt="" priority sizes="(min-width: 64rem) 50vw, 100vw" className="col-span-12 h-auto w-full rounded-panel bg-linear-to-b from-panel to-line/50 p-4 lg:col-span-6" />
        </div>
      </section>

      <section aria-labelledby="approach" className="bg-deep text-panel">
        <div className="sheet section-y grid-12 gap-y-10">
          <h2 id="approach" className="sr-only">Approach</h2>
          <p className="type-title col-span-12 max-w-[26ch] text-[clamp(1.625rem,1.1rem+2vw,2.75rem)] leading-[1.18] lg:col-span-7">{c.statement}</p>
          <ul className="col-span-12 self-end border-b border-ink-line lg:col-span-5">
            {c.highlights.map((h) => <li key={h} className="border-t border-ink-line py-3.5">{h}</li>)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="table-title" className="bg-panel">
        <div className="sheet section-y">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="table-title" className="type-head text-heading">{c.tableTitle}</h2>
            <DraftTag />
          </div>
          <table className="mt-10 w-full text-left max-md:block">
            <thead className="max-md:sr-only">
              <tr className="border-b border-ink">{c.columns.map((h) => <th key={h} scope="col" className="py-3 pr-6 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="max-md:block">
              {c.rows.map(([name, ...rest], i) => (
                <tr key={name} className="border-b border-line align-baseline max-md:block max-md:py-4">
                  <th scope="row" className="type-title py-5 pr-6 text-title max-md:block max-md:py-0 md:w-[32%]">
                    <span className="flex items-baseline gap-4"><span aria-hidden="true" className="font-mono text-body font-normal text-muted">{i + 1}</span>{name}</span>
                  </th>
                  {rest.map((cellText, j) => (
                    <td key={j} className="py-5 pr-6 max-md:block max-md:pt-2 max-md:pb-0">
                      <span aria-hidden="true" className="block text-note text-muted md:hidden">{c.columns[j + 1]}</span>{cellText}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="open-title">
        <div className="sheet section-y grid-12 gap-y-6">
          <h2 id="open-title" className="type-title col-span-12 text-title lg:col-span-4">Facts for this page</h2>
          <div className="col-span-12 grid gap-(--space-column-gap) sm:grid-cols-2 lg:col-span-8">
            {c.open.map((o, i) => <Pending key={o} label={o} className={`min-h-32 ${c.open.length % 2 && i === 0 ? "sm:col-span-2" : ""}`} />)}
          </div>
        </div>
      </section>

      <Link href={`/capabilities/${next.slug}`} className="group block bg-accent focus-visible:-outline-offset-4">
        <span className="sheet flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-12 lg:py-16">
          <span className="type-label">Next capability</span>
          <span className="type-head text-heading underline-offset-8 group-hover:underline">{next.name}</span>
        </span>
      </Link>
    </div>
  );
}
