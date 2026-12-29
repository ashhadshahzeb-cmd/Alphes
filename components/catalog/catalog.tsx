"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { capacityBands, catalogHref, filterProducts, MAX_COMPARE, type CapacityBand, type CatalogQuery } from "@/lib/catalog-query";
import { categories, coolingTypes, type Category, type CoolingType, type Product } from "@/lib/products.types";
import { CompareTable } from "../product/spec-table";
import { Button } from "../ui/button";
import { Still } from "../ui/still";
import { SampleTag } from "../ui/tag";
import { UnitSwitch, Value } from "../ui/units";

export function Catalog({ products, initial }: { products: readonly Product[]; initial: CatalogQuery }) {
  const [query, setQuery] = useState(initial);
  const compareSheet = useRef<HTMLDialogElement>(null);
  const shown = useMemo(() => filterProducts(products, query), [products, query]);
  const compared = query.compare.flatMap((slug) => products.find((p) => p.slug === slug) ?? []);
  const filtered = Boolean(query.category || query.cooling || query.capacity);

  const update = (patch: Partial<CatalogQuery>) => {
    const next = { ...query, ...patch };
    setQuery(next);
    // The address always describes what is on screen, so it can be copied and shared.
    window.history.replaceState(null, "", catalogHref(next));
  };
  const reset = () => update({ category: null, cooling: null, capacity: null });
  const toggleCompare = (slug: string) =>
    update({ compare: query.compare.includes(slug) ? query.compare.filter((s) => s !== slug) : [...query.compare, slug].slice(0, MAX_COMPARE) });

  const inCategory = (category: CatalogQuery["category"]) => products.filter((p) => !category || p.category === category).length;

  return (
    <>
      <div className="px-3 sm:px-5">
        <header className="catalog-banner on-ink relative mx-auto flex max-w-[calc(var(--container-sheet)-1.5rem)] flex-col overflow-clip rounded-panel px-5 pt-10 text-panel sm:px-10 lg:px-11 lg:pt-14">
          <div className="grid-12 items-end gap-y-4">
            <h1 className="type-head col-span-12 text-[clamp(3.25rem,1.5rem+6vw,7.5rem)] leading-[0.95] lg:col-span-7">Products</h1>
            <p className="col-span-12 max-w-[42ch] text-lead text-steel lg:col-span-5">Data halls, power and cooling. Filter by what you need, then compare up to three side by side.</p>
          </div>
          {/* The whole range in one row. Products outside the current filter step back. */}
          <ul aria-hidden="true" className="mt-10 hidden grid-cols-6 items-end sm:grid lg:mt-12">
            {products.map((p, i) => (
              <li key={p.slug} className={`lineup ${/unit|exchanger/.test(p.slug) ? "origin-bottom scale-135" : "scale-108"}`} style={{ animationDelay: `${i * 80}ms` }}>
                <Still name={`${p.slug}-closed`} alt="" sizes="(min-width: 80rem) 16rem, 17vw" priority={i < 2} className={`h-auto w-full transition duration-600 ease-settle ${shown.includes(p) ? "" : "translate-y-3 scale-85 opacity-20"}`} />
              </li>
            ))}
          </ul>
          <Pills label="Category" hideLabel value={query.category} onChange={(category) => update({ category })} onInk
            options={[[null, "All products"], ...(Object.entries(categories) as [Category, string][])]} count={inCategory} />
        </header>
      </div>

      <div className="sheet pt-6 pb-(--space-section) lg:pt-8">
        <form aria-label="Filter products" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap items-end gap-x-8 gap-y-5">
          <Pills label="Cooling type" value={query.cooling} onChange={(cooling) => update({ cooling })} options={[[null, "Any"], ...(Object.entries(coolingTypes) as [CoolingType, string][])]} />
          <label className="block max-sm:w-full">
            <span className="mb-2 block text-note font-medium text-muted">Capacity</span>
            <select value={query.capacity ?? ""} onChange={(e) => update({ capacity: (e.target.value || null) as CapacityBand | null })} className="catalog-select min-h-12.5 w-full cursor-pointer appearance-none rounded-full border border-ink/20 bg-panel pr-12 pl-5 font-medium hover:border-ink sm:w-auto">
              <option value="">Any capacity</option>
              {(Object.keys(capacityBands) as CapacityBand[]).map((k) => <option key={k} value={k}>{capacityBands[k].label}</option>)}
            </select>
          </label>
          <div className="lg:ml-auto">
            <p className="mb-2 text-note font-medium text-muted" aria-hidden="true">Units</p>
            <UnitSwitch />
          </div>
        </form>

        <div className="mt-7 flex min-h-11 flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <p role="status" className="type-title text-title">{shown.length === 1 ? "1 product" : `${shown.length} products`}</p>
          <div className="flex items-center gap-5">
            {filtered && <button type="button" onClick={reset} className="link min-h-9 font-medium">Reset filters</button>}
            <SampleTag />
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="mt-5 rounded-panel bg-panel p-6 py-14 sm:p-12 lg:p-16">
            <h2 className="type-head max-w-[18ch] text-heading">No product matches these filters</h2>
            <p className="mt-4 max-w-[52ch] text-muted">Try a wider capacity range or another cooling type. You can also describe your load in a design review.</p>
            <Button onClick={reset} className="mt-7">Reset filters</Button>
          </div>
        ) : (
          <ul className="mt-5 grid gap-(--space-column-gap) md:grid-cols-2">
            {shown.map((p, i) => {
              const picked = query.compare.includes(p.slug);
              const full = !picked && query.compare.length >= MAX_COMPARE;
              return (
                <li key={p.slug} className="catalog-card group relative flex flex-col rounded-panel bg-panel p-3 lg:p-4">
                  <div className="relative aspect-16/11 overflow-clip rounded-[calc(var(--radius-panel)-0.75rem)] bg-linear-to-b from-steel to-line/70">
                    <Still name={`${p.slug}-closed`} alt="" sizes="(min-width: 48rem) 46vw, 92vw" priority={i === 0} className="absolute inset-0 size-full object-contain p-5 transition duration-500 ease-settle group-focus-within:scale-95 group-focus-within:opacity-0 group-hover:scale-95 group-hover:opacity-0 lg:p-8" />
                    <Still name={`${p.slug}-exploded`} alt="" sizes="(min-width: 48rem) 46vw, 92vw" className="absolute inset-0 size-full scale-90 object-contain p-3 opacity-0 transition duration-500 ease-settle group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:scale-100 group-hover:opacity-100 lg:p-5" />
                    <label className={`absolute top-3 right-3 z-10 inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 text-note font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink lg:top-4 lg:right-4 ${picked ? "cursor-pointer bg-ink text-panel" : full ? "bg-steel text-muted" : "cursor-pointer bg-panel hover:bg-ink hover:text-panel"}`}>
                      <input type="checkbox" checked={picked} disabled={full} onChange={() => toggleCompare(p.slug)} className="size-4.5 accent-action outline-none" />
                      <span>{full ? "Three is the limit" : "Compare"}<span className="sr-only">{full ? ". Compare" : ""} {p.name}</span></span>
                    </label>
                  </div>
                  <div className="flex flex-1 flex-col px-3 pt-6 pb-4 lg:px-5 lg:pb-5">
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <h2 className="type-head text-[clamp(1.625rem,1.2rem+1.35vw,2.5rem)] leading-[1.08]">
                          <Link href={`/products/${p.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-ink">{p.name}</Link>
                        </h2>
                        <p className="mt-2 max-w-[44ch] text-muted">{p.purpose}</p>
                      </div>
                      <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border border-ink/25 transition-colors group-hover:border-action group-hover:bg-action group-hover:text-panel">
                        <svg width="16" height="14" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M0 6h12M7.5 1.2 12.3 6l-4.8 4.8" /></svg>
                      </span>
                    </div>
                    <dl className="mt-auto grid grid-cols-2 gap-x-6 gap-y-3 pt-7">
                      {[{ label: p.capacityLabel, value: p.capacityRange, lead: true }, { label: "Cooling type", value: coolingTypes[p.coolingType], lead: true }, { label: "Width", value: p.dimensions.width }, { label: "Weight, dry", value: p.weight }].map((s) => (
                        <div key={s.label} className="border-t border-line pt-2.5">
                          <dt className="text-note text-muted">{s.label}</dt>
                          <dd className={s.lead ? "type-title text-title" : "font-medium"}><Value value={s.value} /></dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {compared.length > 0 && (
          <div role="region" aria-label="Compare products" className="compare-bar on-ink sticky bottom-3 z-30 mx-auto mt-6 flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[1.75rem] bg-ink p-3 text-steel ring-1 ring-ink-line sm:bottom-5 sm:pl-4">
            <div className="flex min-w-0 items-center gap-4">
              <div aria-hidden="true" className="flex gap-1.5">
                {Array.from({ length: MAX_COMPARE }, (_, i) => {
                  const p = compared[i];
                  return (
                    <span key={i} className={`grid size-12 place-items-center overflow-clip rounded-edge ${p ? "bg-panel" : "border border-dashed border-mist/60"}`}>
                      {p && <Still name={`${p.slug}-closed`} alt="" sizes="4rem" className="h-auto w-full" />}
                    </span>
                  );
                })}
              </div>
              <p className="hidden min-w-0 text-note sm:block sm:max-w-[34ch]">
                {compared.length === 1 ? `${compared[0]!.name}. Add one or two more to compare.` : compared.map((p) => p.name).join(", ")}
              </p>
            </div>
            <div className="flex items-center gap-5 max-sm:w-full max-sm:justify-between">
              <button type="button" onClick={() => update({ compare: [] })} className="link min-h-11 px-1 font-medium">Clear</button>
              <Button disabled={compared.length < 2} onClick={() => compareSheet.current?.showModal()} className="min-h-12!">
                Compare {compared.length} side by side
              </Button>
            </div>
          </div>
        )}
      </div>

      <dialog ref={compareSheet} aria-labelledby="compare-title" className="compare-sheet m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-auto rounded-t-panel bg-panel text-ink backdrop:bg-ink/70">
        <div className="sheet py-8 lg:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <h2 id="compare-title" className="type-head text-heading">Compare</h2>
              <SampleTag />
            </div>
            <Button look="outline" onClick={() => compareSheet.current?.close()}>Close comparison</Button>
          </div>
          <div tabIndex={0} role="region" aria-label="Comparison table" className="mt-6 overflow-x-auto pb-4">
            <CompareTable products={compared} />
          </div>
        </div>
      </dialog>
    </>
  );
}

/** One choice from a short list, all options in view. */
function Pills<K extends string>({ label, value, options, onChange, count, onInk = false, hideLabel = false }: {
  label: string;
  value: K | null;
  options: readonly (readonly [K | null, string])[];
  onChange: (v: K | null) => void;
  count?: (v: K | null) => number;
  onInk?: boolean;
  hideLabel?: boolean;
}) {
  return (
    <fieldset className={onInk ? "mt-8 mb-5 sm:mb-8 lg:mt-2 lg:mb-9" : "max-sm:w-full"}>
      <legend className={hideLabel ? "sr-only" : "mb-2 text-note font-medium text-muted"}>{label}</legend>
      <div className={`flex w-full gap-1 p-1 ${onInk ? "flex-col rounded-[1.75rem] bg-ink ring-1 ring-ink-line sm:w-fit sm:flex-row sm:rounded-full" : "rounded-full border border-ink/20 bg-panel sm:w-fit"}`}>
        {options.map(([k, text]) => (
          <label
            key={k ?? "all"}
            className={`flex cursor-pointer items-center justify-center gap-2.5 rounded-full font-medium whitespace-nowrap transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${onInk ? "min-h-12 px-5 text-mist hover:text-panel has-checked:bg-panel has-checked:text-ink has-focus-visible:outline-panel lg:min-h-13 lg:px-7" : "min-h-10 flex-auto px-3.5 text-muted max-sm:px-2 max-sm:text-[0.9375rem] hover:text-ink has-checked:bg-ink has-checked:text-panel has-focus-visible:outline-ink sm:px-4.5"}`}
          >
            <input type="radio" name={label} value={k ?? ""} checked={value === k} onChange={() => onChange(k)} className="sr-only" />
            {text}
            {count && <span aria-hidden="true" className="font-mono text-note">{count(k)}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
