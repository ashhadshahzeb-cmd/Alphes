"use client";
import { lazy, Suspense, useRef, useState, type FocusEvent } from "react";
import type { Product } from "@/lib/products.types";
import { useStage } from "@/lib/render-mode";
import { restingTurn } from "@/three/turn";
import { ButtonLink, control } from "../ui/button";
import { Still } from "../ui/still";
import { SampleTag } from "../ui/tag";
import { TurnButtons } from "../ui/turn-buttons";
import { Value } from "../ui/units";
import { families } from "./content";

const ProductStage = lazy(() => import("@/three/stages/ProductStage"));
const ignore = () => {};

export type FamilyProduct = Pick<Product, "slug" | "name" | "category" | "purpose" | "keyFigures">;

/** Two large panels. The second slides over the first, and each shows its products on one live 3D stage. */
export function Families({ products }: { products: readonly FamilyProduct[] }) {
  return (
    <section aria-labelledby="families-title" className="bg-panel px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-[calc(var(--container-sheet)-1.5rem)]">
        <div className="grid-12 items-end gap-y-4 px-2 pt-[clamp(2rem,4vw,4rem)] pb-8 sm:px-5 lg:px-11 lg:pb-12">
          <h2 id="families-title" className="type-head col-span-12 text-display lg:col-span-8">Product families</h2>
          <p className="col-span-12 max-w-[36ch] text-lead text-muted lg:col-span-4">One builds the room. The other carries the heat out of it.</p>
        </div>
        <div className="space-y-3 sm:space-y-5">
          {families.map((f, i) => <Family key={f.category} family={f} products={products.filter((p) => p.category === f.category)} navy={i === 1} />)}
        </div>
      </div>
    </section>
  );
}

function Family({ family, products, navy }: { family: (typeof families)[number]; products: readonly FamilyProduct[]; navy: boolean }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(true);
  const start = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const turn = useRef(restingTurn());
  const { mount, active, ready, onReady, onFail } = useStage(frame, true);
  const { slug, name } = products[at]!;
  const look = navy ? "float" : "light";

  // The next panel can cover this one while it is pinned. Keyboard focus brings it back into the open.
  const uncover = (e: FocusEvent<HTMLElement>) => {
    if (!e.target.matches(":focus-visible") || getComputedStyle(e.currentTarget).position !== "sticky") return;
    const top = start.current!.getBoundingClientRect().top;
    if (top < 0) scrollBy({ top: top - 88 });
  };

  return (
    <>
      <div ref={start} aria-hidden="true" className="mb-0! h-0" />
      <article aria-labelledby={`family-${family.category}`} onFocusCapture={uncover} className={`family overflow-clip rounded-panel ${navy ? "family-navy on-ink text-panel" : "bg-linear-to-br from-steel via-steel to-line text-ink"}`}>
        <div className="grid-12 lg:h-full">
          <div className="relative col-span-12 lg:order-2 lg:col-span-7">
            <div ref={frame} data-stage="family" data-ready={ready} className="relative aspect-4/3 w-full lg:absolute lg:inset-0 lg:aspect-auto">
              <Still key={slug} name={`${slug}-${open ? "exploded" : "closed"}`} alt={open ? `${name}, opened to show the parts inside.` : `${name}, closed.`} sizes="(min-width: 64rem) 58vw, 100vw" className={`absolute inset-0 size-full object-contain p-2 transition-opacity duration-500 lg:p-6 ${ready ? "opacity-0" : ""}`} />
              {mount && (
                <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "" : "opacity-0"}`}>
                  <Suspense fallback={null}>
                    <ProductStage key={slug} slug={slug} surface={frame} turn={turn} exploded={open} active={active} onReady={onReady} onFail={onFail} onPoints={ignore} />
                  </Suspense>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-1 sm:px-8 lg:absolute lg:inset-x-0 lg:bottom-0 lg:justify-end lg:p-8">
              <button type="button" onClick={() => setOpen((o) => !o)} className={`min-h-11 px-5 text-note font-medium ${control[look]}`}>
                {open ? "Put it together" : "Take it apart"}<span className="sr-only">: {name}</span>
              </button>
              {ready && <TurnButtons turn={turn} float={navy} />}
            </div>
          </div>

          <div className="col-span-12 flex flex-col p-5 sm:p-8 lg:order-1 lg:col-span-5 lg:py-10 lg:pr-0 lg:pl-11">
            <h3 id={`family-${family.category}`} className="type-head text-heading">{family.name}</h3>
            <p className={`mt-2 max-w-[40ch] ${navy ? "text-mist" : "text-muted"}`}>{family.tagline}</p>
            <ul className="mt-6 lg:mt-auto lg:pt-6">
              {products.map((p, i) => {
                const on = i === at;
                return (
                  <li key={p.slug} className={`border-t ${navy ? "border-mist/30" : "border-ink/20"}`}>
                    <h4>
                      <button type="button" aria-expanded={on} aria-controls={`about-${p.slug}`} onClick={() => setAt(i)} className={`flex min-h-13 w-full items-center gap-4 text-left transition-[font-size,color] duration-300 ${on ? "type-title text-title" : navy ? "text-mist hover:text-panel" : "text-muted hover:text-ink"}`}>
                        <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full transition-colors ${on ? (navy ? "bg-sky" : "bg-action") : "border border-current"}`} />
                        {p.name}
                      </button>
                    </h4>
                    <div id={`about-${p.slug}`} inert={!on} className={`grid transition-[grid-template-rows,opacity] duration-400 ease-settle ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}>
                      <div className="overflow-hidden pl-6.5">
                        <p className={`max-w-[44ch] ${navy ? "text-mist" : "text-muted"}`}>{p.purpose}</p>
                        <dl className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-2">
                          {p.keyFigures.slice(0, 2).map((s) => (
                            <div key={s.label}>
                              <dt className={`text-note ${navy ? "text-mist" : "text-muted"}`}>{s.label}</dt>
                              <dd className="type-title text-title"><Value value={s.value} /></dd>
                            </div>
                          ))}
                          <div><dt className="sr-only">Status</dt><dd><SampleTag onInk={navy} /></dd></div>
                        </dl>
                        <ButtonLink href={`/products/${p.slug}`} look={navy ? "outline-on-ink" : "outline"} className="mx-1 mt-4 mb-5 min-h-11! px-5! py-2! text-note!">See the {p.name}</ButtonLink>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className={`border-t pt-5 ${navy ? "border-mist/30" : "border-ink/20"}`}>
              <ButtonLink href={`/products?category=${family.category}`}>{family.button}</ButtonLink>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
