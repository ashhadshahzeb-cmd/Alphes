import type { Metadata } from "next";
import Link from "next/link";
import { facts, places, principles, team } from "@/components/about/content";
import { Timeline } from "@/components/about/timeline";
import { ButtonLink } from "@/components/ui/button";
import { CallBand } from "@/components/ui/call-band";
import { Still } from "@/components/ui/still";
import { SampleTag } from "@/components/ui/tag";
import { capabilities } from "@/lib/capabilities";

export const metadata: Metadata = {
  title: "About",
  description: "ALPHES provides critical infrastructure: modular data centers and advanced cooling systems.",
  alternates: { canonical: "/about" },
};

const wide = "mx-auto max-w-[calc(var(--container-sheet)-1.5rem)]";

export default function AboutPage() {
  return (
    <>
      {/* Opening: the headline, then a wall of tiles */}
      <section aria-labelledby="about-title" className="bg-panel px-3 pt-(--size-header) pb-3 sm:px-5 sm:pb-5">
        <div className={wide}>
          <div className="grid-12 items-end gap-y-6 px-2 pt-[clamp(2.5rem,5vw,5rem)] pb-[clamp(2rem,3.5vw,3.5rem)] sm:px-5 lg:px-11">
            <h1 id="about-title" className="type-head col-span-12 text-display lg:col-span-7">The people behind the hall and its cooling</h1>
            <div className="col-span-12 lg:col-span-5">
              <p className="max-w-[44ch] text-lead text-muted">ALPHES designs and delivers modular data centers and the cooling systems that run them.</p>
              <p className="mt-5"><SampleTag>Sample content to confirm</SampleTag></p>
            </div>
          </div>
          <div className="grid gap-3 sm:gap-5 lg:grid-cols-[2fr_1fr]">
            <div className="on-ink relative min-h-80 overflow-clip rounded-panel bg-linear-to-br from-action via-deep to-ink sm:min-h-120 lg:min-h-152">
              <Still name="plant-data-hall-wide" sizes="(min-width: 64rem) 66vw, 100vw" alt="Model of an open data hall with two rows of racks, cooling units and dry coolers outside." priority className="absolute inset-0 size-full object-cover" />
            </div>
            <dl className="grid grid-cols-2 gap-3 sm:gap-5">
              {facts.map((f, i) => (
                <div key={f.label} className={`flex min-h-40 flex-col-reverse justify-between rounded-panel p-5 lg:p-6 ${["bg-accent text-ink", "bg-steel text-ink", "bg-steel text-ink", "on-ink bg-action text-panel"][i]}`}>
                  <dt className="text-lead leading-tight">{f.label}</dt>
                  <dd className="type-head text-[clamp(3rem,1.6rem+2.9vw,5.5rem)] leading-none proportional-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="story-title" className="bg-panel">
        <div className="sheet section-y">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 lg:mb-14">
            <h2 id="story-title" className="type-head text-heading">How we got here</h2>
            <SampleTag>Sample history</SampleTag>
          </div>
          <Timeline />
        </div>
      </section>

      <section aria-labelledby="principles-title" className="on-ink bg-deep text-panel">
        <div className="sheet section-y">
          <h2 id="principles-title" className="type-title text-title text-accent">What we hold to</h2>
          <ul className="mt-6">
            {principles.map((p) => (
              <li key={p.title} className="grid-12 items-end gap-y-4 border-t border-mist/30 py-[clamp(1.75rem,3.5vw,3.5rem)] last:pb-0">
                <h3 className="type-head col-span-12 max-w-[16ch] text-display lg:col-span-8">{p.title}</h3>
                <p className="col-span-12 max-w-[40ch] text-lead text-mist lg:col-span-4">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Roles, each shown with what the person answers for. Portraits and names come from ALPHES. */}
      <section aria-labelledby="team-title" className="sheet section-y">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="team-title" className="type-head text-heading">Who answers for what</h2>
            <p className="mt-3 max-w-[46ch] text-lead text-muted">Each lead is shown with the part of the site they are responsible for.</p>
          </div>
          <SampleTag>Sample roles</SampleTag>
        </div>
        <ul className="mt-10 grid gap-x-(--space-column-gap) gap-y-10 grid-cols-2 lg:grid-cols-4">
          {team.map((t) => (
            <li key={t.role} className="group">
              <div className="overflow-clip rounded-panel bg-panel transition-colors duration-300 group-hover:bg-accent">
                <Still name={t.still} alt="" sizes="(min-width: 64rem) 25vw, 50vw" className="aspect-square w-full object-contain p-3 transition-transform sm:p-6 duration-600 ease-settle group-hover:scale-105" />
              </div>
              <h3 className="type-title mt-4 text-title">{t.role}</h3>
              <p className="mt-1 max-w-[32ch] text-muted">{t.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="places-title" className="bg-panel">
        <div className="sheet section-y">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="places-title" className="type-head text-heading">Where we work</h2>
            <SampleTag>Sample locations</SampleTag>
          </div>
          <ul className="mt-10 border-b border-line">
            {places.map((p) => (
              <li key={p.region} className="grid-12 items-baseline gap-y-1 border-t border-line py-6">
                <h3 className="type-head col-span-12 text-[clamp(1.75rem,1.3rem+1.6vw,2.75rem)] leading-tight lg:col-span-4">{p.region}</h3>
                <p className="type-title col-span-12 text-title sm:col-span-6 lg:col-span-4">{p.what}</p>
                <p className="col-span-12 text-muted sm:col-span-6 lg:col-span-4">{p.does}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="work-title" className="sheet section-y">
        <h2 id="work-title" className="type-head text-heading">What we do for you</h2>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-5">
          {capabilities.map((c) => (
            <li key={c.slug} className="group relative grid grid-cols-[1fr_38%] items-center gap-4 rounded-panel bg-panel p-6 transition-colors duration-300 hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-3 lg:p-8">
              <div>
                <h3 className="type-title text-title"><Link href={`/capabilities/${c.slug}`} className="outline-none after:absolute after:inset-0">{c.name}</Link></h3>
                <p className="mt-2 max-w-[34ch] text-muted group-hover:text-ink">{c.tagline}</p>
              </div>
              <Still name={c.still} alt="" sizes="(min-width: 40rem) 20vw, 38vw" className="h-36 w-full object-contain" />
            </li>
          ))}
        </ul>
      </section>

      <CallBand id="talk-title" title="Bring a load and a site" text="Four short steps give an engineer enough to judge which system fits." still="dry-cooler-exploded">
        <ButtonLink href="/design-review">Request a design review</ButtonLink>
      </CallBand>
    </>
  );
}
