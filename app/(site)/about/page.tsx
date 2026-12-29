import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Pending } from "@/components/ui/pending";
import { Still, StillPair } from "@/components/ui/still";
import { capabilities } from "@/lib/capabilities";

export const metadata: Metadata = {
  title: "About",
  description: "ALPHES provides critical infrastructure: modular data centers and advanced cooling systems.",
  alternates: { canonical: "/about" },
};

const audiences = [
  ["Hyperscalers", "One design, repeated across many sites."],
  ["Neocloud providers", "Dense racks soon, with room to grow."],
  ["Data center developers", "A clear list of what the site must supply."],
] as const;

export default function AboutPage() {
  return (
    <>
      <section aria-labelledby="about-title" className="on-ink relative bg-deep pt-(--size-header) text-panel">
        <div className="sheet pt-[clamp(2.5rem,5vw,5rem)]">
          <h1 id="about-title" className="type-head max-w-[16ch] text-display">Infrastructure for dense compute</h1>
          <p className="mt-5 max-w-[50ch] text-lead text-mist">ALPHES is a critical infrastructure solutions provider. It designs and delivers modular data centers and advanced cooling systems.</p>
        </div>
        <div className="h-[clamp(20rem,46vw,44rem)] overflow-clip">
          <StillPair name="plant-overview" alt="Model of a modular data center with a power module, a data hall and two dry coolers." priority className="size-full object-cover" />
        </div>
      </section>

      <section aria-labelledby="work-title" className="sheet section-y grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="work-title" className="type-head text-heading">Who we work for</h2>
          <dl className="mt-8 border-b border-line">
            {audiences.map(([who, need]) => (
              <div key={who} className="border-t border-line py-5"><dt className="type-title text-title">{who}</dt><dd className="mt-1">{need}</dd></div>
            ))}
          </dl>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <h2 className="type-head text-heading">What we do</h2>
          <ul className="mt-8 border-b border-line">
            {capabilities.map((c) => (
              <li key={c.slug} className="group relative border-t border-line py-5">
                <Link href={`/capabilities/${c.slug}`} className="type-title text-title underline-offset-4 group-hover:underline after:absolute after:inset-0">{c.name}</Link>
                <p className="mt-1">{c.tagline}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="company-title" className="bg-panel">
        <div className="sheet section-y">
          <h2 id="company-title" className="type-head text-heading">The company</h2>
          <p className="mt-3 max-w-[52ch] text-lead text-muted">Hatched areas mark facts that only ALPHES can supply.</p>
          <div className="grid-12 mt-10 gap-y-(--space-column-gap)">
            <Pending label="Founding story and year" className="col-span-12 min-h-72 md:col-span-7 lg:min-h-96" />
            <div className="col-span-12 grid gap-(--space-column-gap) md:col-span-5">
              <Pending label="Head office" className="min-h-32" />
              <Pending label="Sites and service regions" className="min-h-32" />
            </div>
            <Pending label="Leadership team, with photos" className="col-span-12 min-h-56 lg:col-span-8" />
            <Pending label="Certifications" className="col-span-12 min-h-32 lg:col-span-4" />
          </div>
        </div>
      </section>

      <section aria-labelledby="talk-title">
        <div className="sheet grid-12 items-center gap-y-8 py-(--space-section)">
          <div className="col-span-12 lg:col-span-6">
            <h2 id="talk-title" className="type-head text-heading">Bring a load and a site</h2>
            <p className="mt-4 max-w-[44ch] text-lead">Four short steps give an engineer enough to judge which system fits.</p>
            <ButtonLink href="/design-review" className="mt-8">Request a design review</ButtonLink>
          </div>
          <Still name="modular-data-hall-closed" alt="" sizes="(min-width: 64rem) 50vw, 100vw" className="col-span-12 h-auto w-full rounded-panel bg-linear-to-b from-panel to-line/50 p-4 lg:col-span-6" />
        </div>
      </section>
    </>
  );
}
