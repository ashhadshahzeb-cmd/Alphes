import type { Metadata } from "next";
import Link from "next/link";
import { captureMethods, terms } from "@/components/technology/content";
import { LoopDiagram } from "@/components/technology/loop-diagram";
import { SystemView } from "@/components/technology/system-view";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Technology",
  description: "How liquid cooling carries heat from a processor to outside air, step by step, with an interactive loop diagram.",
  alternates: { canonical: "/technology" },
};

export default function TechnologyPage() {
  return (
    <div className="pt-(--size-header)">
      <section aria-labelledby="tech-title" className="sheet pt-[clamp(2.5rem,5vw,5rem)] pb-(--space-section)">
        <h1 id="tech-title" className="type-head max-w-[16ch] text-display">How liquid cooling works</h1>
        <p className="mt-5 max-w-[52ch] text-lead">Two closed loops carry heat from the chip to outside air. Follow it through five stations.</p>
        <h2 className="sr-only">The two loops</h2>
        <div className="mt-10"><LoopDiagram /></div>
      </section>

      <SystemView />

      <section aria-labelledby="capture-title" className="bg-panel">
        <div className="sheet section-y">
          <h2 id="capture-title" className="type-head text-heading">Where heat enters the liquid</h2>
          <p className="mt-3 max-w-[52ch] text-lead text-muted">The closer to the chip, the more heat each rack can carry. Many halls use more than one method.</p>
          <div tabIndex={0} role="region" aria-label="Three ways to capture heat" className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[46rem] table-fixed text-left">
              <thead>
                <tr className="border-b border-ink align-bottom">
                  <td className="w-28 lg:w-40" />
                  {captureMethods.map((m) => <th key={m.name} scope="col" className="type-title py-4 pr-6 text-title">{m.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {([["How", "how"], ["Suits", "suits"], ["Limit", "limit"]] as const).map(([label, key]) => (
                  <tr key={key} className="border-b border-line align-baseline">
                    <th scope="row" className="py-4 pr-4 font-normal text-muted">{label}</th>
                    {captureMethods.map((m) => <td key={m.name} className="py-4 pr-6">{m[key]}</td>)}
                  </tr>
                ))}
                <tr className="align-baseline">
                  <th scope="row" className="py-4 pr-4 font-normal text-muted">Product</th>
                  {captureMethods.map((m) => <td key={m.name} className="py-2 pr-6"><Link href={`/products/${m.slug}`} className="link inline-flex min-h-11 items-center font-semibold">{m.product}</Link></td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="terms-title" className="sheet section-y grid-12 gap-y-8">
        <div className="col-span-12 lg:col-span-4">
          <h2 id="terms-title" className="type-head text-heading lg:sticky lg:top-24">Five terms that decide a design</h2>
        </div>
        <dl className="col-span-12 border-b border-ink lg:col-span-8">
          {terms.map(([term, text]) => (
            <div key={term} className="grid gap-x-8 gap-y-1 border-t border-ink py-6 md:grid-cols-[2fr_3fr]">
              <dt className="type-title text-title">{term}</dt>
              <dd className="max-w-[52ch]">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="flow-title" className="bg-accent">
        <div className="sheet flex flex-wrap items-end justify-between gap-8 py-16 lg:py-24">
          <div>
            <h2 id="flow-title" className="type-head max-w-[18ch] text-heading">Work out the flow for your load</h2>
            <p className="mt-4 max-w-[44ch] text-lead">The calculator on the cooling unit page shows the formula it uses.</p>
          </div>
          <ButtonLink href="/products/coolant-distribution-unit#flow">Open the flow calculator</ButtonLink>
        </div>
      </section>
    </div>
  );
}
