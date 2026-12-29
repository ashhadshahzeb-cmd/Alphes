import { projectTypes } from "@/lib/lead";
import { Button, ButtonLink } from "../ui/button";
import { Still } from "../ui/still";
import { SampleTag } from "../ui/tag";
import { articles, quotes } from "./content";

/** The hall and its cooling arrive from both sides and join. The pipes cross the seam last. */
export function Focus() {
  const halves = [
    { name: "The hall", text: "Racks, power and a contained hot aisle, built in sections.", still: "modular-data-hall-exploded", href: "/products?category=modular-data-centers", link: "View halls and power" },
    { name: "Its cooling", text: "Two liquid loops that carry the heat from the rack to outside air.", still: "coolant-distribution-unit-exploded", href: "/products?category=advanced-cooling", link: "View cooling systems" },
  ];
  return (
    <section aria-labelledby="focus-title" className="overflow-x-clip bg-steel">
      <div className="sheet section-y">
        <div className="grid-12 items-end gap-y-6">
          <h2 id="focus-title" className="type-head col-span-12 text-display lg:col-span-8">Two things, done together: <span className="text-action">the hall and its cooling.</span></h2>
          <p className="col-span-12 max-w-[44ch] text-muted lg:col-span-4">
            Dense compute fails at the joints between building, power and liquid. ALPHES designs them as one system. The cooling unit is where the loops meet, so start there.
          </p>
        </div>
        <div className="join on-ink relative mt-10 grid text-panel lg:mt-16 lg:grid-cols-2">
          {halves.map((h, i) => (
            <div key={h.name} className={`join-half relative flex min-h-124 flex-col justify-between overflow-clip bg-deep p-6 sm:min-h-136 lg:min-h-144 lg:p-10 ${i ? "rounded-b-panel lg:rounded-l-none lg:rounded-r-panel" : "rounded-t-panel lg:rounded-l-panel lg:rounded-r-none"}`}>
              <span aria-hidden="true" className="absolute inset-0 bg-radial from-action/60 to-transparent to-65%" />
              <h3 className="type-head relative z-10 text-heading">{h.name}</h3>
              <Still name={h.still} alt="" sizes="(min-width: 64rem) 45vw, 90vw" className="absolute inset-x-0 top-[46%] mx-auto h-[50%] w-auto max-w-none -translate-y-1/2 object-contain lg:top-[47%] lg:h-[54%]" />
              <div className="relative z-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                <p className="max-w-[32ch] text-steel">{h.text}</p>
                <ButtonLink href={h.href} look="outline-on-ink" className="bg-ink/70">{h.link}</ButtonLink>
              </div>
            </div>
          ))}
          <span aria-hidden="true" className="join-pipes absolute top-1/2 left-1/2 hidden w-56 -translate-x-1/2 -translate-y-1/2 space-y-4 lg:block">
            <span className="block h-4 rounded-full bg-supply" />
            <span className="block h-4 rounded-full bg-return" />
          </span>
        </div>
      </div>
    </section>
  );
}

/** Sample quotes, tagged as such. The two columns drift apart a little as they scroll. */
export function TrustedBy() {
  return (
    <section aria-labelledby="trusted-title" className="overflow-x-clip bg-panel">
      <div className="sheet section-y grid-12 gap-y-10">
        <div className="col-span-12 lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <h2 id="trusted-title" className="type-head text-display">Trusted by</h2>
            <p className="mt-5 max-w-[34ch] text-lead text-muted">Sample quotes, to show the layout. Customers&rsquo; own words replace them once ALPHES has permission to publish.</p>
          </div>
        </div>
        <ul className="col-span-12 grid gap-(--space-column-gap) sm:grid-cols-2 lg:col-span-8">
          {quotes.map((q, i) => (
            <li key={q.who} className={`quote relative rounded-panel p-6 lg:p-8 ${i === 0 ? "bg-deep text-panel" : i === 3 ? "bg-action text-panel" : "bg-steel"} ${i % 2 ? "quote-late sm:top-16 lg:top-24" : ""}`}>
              <figure className="flex h-full min-h-72 flex-col lg:min-h-96">
                <div className="flex items-start justify-between gap-4">
                  <svg aria-hidden="true" viewBox="0 0 48 36" fill="currentColor" className={`w-12 ${i === 0 ? "text-sky" : i === 3 ? "text-panel" : "text-action"}`}>
                    <path d="M0 36V20C0 8 6 1.5 18 0v7c-5.500 1.200-8 4.500-8 9h8v20zM28 36V20C28 8 34 1.500 46 0v7c-5.500 1.200-8 4.500-8 9h8v20z" />
                  </svg>
                  <span className="rounded-full border border-current px-3 py-0.5 text-note font-medium whitespace-nowrap">Sample quote</span>
                </div>
                <blockquote className="type-title mt-7 text-[clamp(1.3125rem,1.05rem+0.85vw,1.75rem)] leading-[1.28]">{q.text}</blockquote>
                <figcaption className="mt-auto pt-9">
                  <span className="block font-semibold">{q.role}</span>
                  <span className={i === 0 ? "text-mist" : i === 3 ? "" : "text-muted"}>{q.who}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="hidden h-16 sm:block" />
    </section>
  );
}

export function AboutShort() {
  return (
    <section aria-labelledby="about-title" className="on-ink bg-deep text-panel">
      <div className="sheet section-y grid-12 gap-y-8">
        <h2 id="about-title" className="type-head col-span-12 text-heading lg:col-span-4">About ALPHES</h2>
        <div className="col-span-12 lg:col-span-8">
          <p className="type-title max-w-[30ch] text-[clamp(1.625rem,1.1rem+2vw,2.75rem)] leading-[1.18]">ALPHES provides critical infrastructure: modular data centers, and the cooling that lets them run at high density.</p>
          <ButtonLink href="/about" look="outline-on-ink" className="mt-9">About ALPHES</ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function News() {
  return (
    <section aria-labelledby="news-title" className="bg-steel">
      <div className="sheet section-y">
        <h2 id="news-title" className="type-head text-heading">Latest news</h2>
        <p className="mt-3 max-w-[48ch] text-lead text-muted">Example topics, to show the layout.</p>
        <ul className="grid-12 mt-10 gap-y-8">
          {articles.map((a, i) => (
            <li key={a.title} className={`col-span-12 flex flex-col rounded-panel bg-panel p-4 pb-7 lg:p-5 lg:pb-8 ${i === 0 ? "lg:col-span-6" : "md:col-span-6 lg:col-span-3"}`}>
              <Still name={a.still} alt="" sizes="(min-width: 64rem) 45vw, 90vw" className={`mb-6 w-full rounded-[1.25rem] bg-linear-to-b from-steel to-line/60 object-contain p-4 ${i === 0 ? "aspect-16/9" : "aspect-4/3"}`} />
              <p className="type-label flex flex-wrap items-center gap-3 px-2 text-action"><SampleTag>Sample article</SampleTag>{a.kind}</p>
              <h3 className={`type-title mt-3 px-2 ${i === 0 ? "max-w-[24ch] text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] leading-tight" : "text-title"}`}>{a.title}</h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A plain GET form, so the first answer carries into the full form even without JavaScript. */
export function ReviewCall() {
  return (
    <section aria-labelledby="review-title" className="bg-steel px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="grid-12 relative mx-auto max-w-[calc(var(--container-sheet)-1.5rem)] gap-y-10 overflow-clip rounded-panel bg-accent p-5 pt-12 sm:p-8 sm:pt-14 lg:p-5 lg:pl-14">
        <div className="col-span-12 flex flex-col lg:col-span-6 lg:pt-14">
          <h2 id="review-title" className="type-head max-w-[13ch] text-display">Start with your load and your site</h2>
          <p className="mt-6 max-w-[40ch] text-lead">Four short steps. An engineer can then judge which system fits and what is missing.</p>
          <Still name="hero-overview-wide" alt="" sizes="(min-width: 64rem) 60vw, 100vw" className="review-model mt-auto -mb-5 hidden w-[116%] max-w-none -translate-x-[10%] pt-6 lg:block" />
        </div>
        <form action="/design-review" className="relative col-span-12 flex flex-col rounded-[calc(var(--radius-panel)-0.5rem)] bg-panel p-5 sm:p-8 lg:col-span-6 lg:p-10 xl:col-span-5 xl:col-start-8">
          <fieldset className="pb-6">
            <legend className="type-title text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] leading-tight">What are you planning?</legend>
            <div className="mt-6 grid gap-3">
              {Object.entries(projectTypes).map(([value, label], i) => (
                <label key={value} className="group/r flex min-h-18 cursor-pointer lg:min-h-20 items-center justify-between gap-4 rounded-[1.125rem] bg-steel px-5 py-4 text-lead font-medium transition-colors hover:bg-line/70 has-checked:bg-ink has-checked:text-panel has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-action">
                  {label}
                  <input type="radio" name="project" value={value} defaultChecked={i === 0} className="size-6 shrink-0 appearance-none rounded-full border-2 border-muted outline-none checked:border-[0.45rem] checked:border-accent" />
                </label>
              ))}
            </div>
          </fieldset>
          <Button type="submit" className="mt-auto min-h-14! w-full">Continue to load and site</Button>
        </form>
      </div>
    </section>
  );
}
