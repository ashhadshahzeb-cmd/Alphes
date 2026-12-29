"use client";
import { useRef, useState, type FocusEvent } from "react";
import { useStage } from "@/lib/render-mode";
import { restingTurn } from "@/three/turn";
import { ButtonLink, control } from "../ui/button";
import { FlowKey } from "../ui/flow-key";
import { TurnButtons } from "../ui/turn-buttons";
import { heroSteps } from "./content";
import { PlantView } from "./plant";

/** The next section can cover the pinned hero. Moving back into it with the keyboard scrolls it into the open. */
function uncover(e: FocusEvent<HTMLElement>) {
  if (scrollY > 0 && e.target.matches(":focus-visible") && getComputedStyle(e.currentTarget).position === "sticky") scrollTo({ top: 0 });
}

/** Headline on white, then the whole site on a navy stage. The steps move the camera along the heat path. */
export function Hero() {
  const surface = useRef<HTMLDivElement>(null);
  const turn = useRef(restingTurn());
  // The hero stays pinned under the next section. This marker scrolls away, so the scene stops drawing once it is covered.
  const marker = useRef<HTMLDivElement>(null);
  const plant = useStage(marker, true);
  const { ready } = plant;
  const [at, setAt] = useState(0);
  const [roofOpen, setRoofOpen] = useState(true);
  const step = heroSteps[at]!;
  const whole = step.id === "overview";
  return (
    <>
      <div ref={marker} aria-hidden="true" className="absolute inset-x-0 top-0 h-svh" />
      <section aria-labelledby="hero-title" className="hero bg-linear-to-b from-panel from-40% to-steel" onFocusCapture={uncover}>
        <div className="hero-inner flex h-full flex-col pt-[calc(var(--size-header)+clamp(1.25rem,3.6svh,2.75rem))]">
          <div className="sheet grid-12 items-end gap-y-6">
            {/* Words rise into place, then the last word is built from three blocks. The blocks draw their letters in CSS, so the text stays whole for search and screen readers. */}
            <h1 id="hero-title" className="type-head col-span-12 text-[clamp(2.5rem,0.9rem+7.2vw,4.75rem)] leading-[1.12] lg:col-span-7 lg:text-[clamp(3.25rem,5.3vw,5.25rem)]">
              {["Data", "center", "capacity,"].map((w, i) => <span key={w}><span className="hero-word" style={{ animationDelay: `${i * 70}ms` }}>{w}</span>{" "}</span>)}
              <span className="whitespace-nowrap text-action"><span className="hero-word" style={{ animationDelay: "210ms" }}>built</span> <span className="hero-word" style={{ animationDelay: "280ms" }}>in</span></span>{" "}
              <span className="hero-build"><span className="sr-only">modules.</span>{["mod", "ul", "es."].map((t) => <span key={t} aria-hidden="true" data-t={t} className="hero-block" />)}</span>
            </h1>
            <div className="col-span-12 lg:col-span-5">
              <p className="max-w-[40ch] text-lead text-muted">
                ALPHES designs and delivers modular data centers and the cooling systems that run them.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5 max-sm:flex-col sm:[&>a]:px-5">
                <ButtonLink href="/products?category=modular-data-centers">View modular data centers</ButtonLink>
                <ButtonLink href="/products?category=advanced-cooling" look="outline">View cooling systems</ButtonLink>
              </div>
            </div>
          </div>

          <div className="mt-7 flex w-full flex-1 px-3 pb-3 sm:px-5 sm:pb-5 lg:min-h-0">
            <div ref={surface} data-stage="plant" data-ready={ready} className="hero-stage on-ink relative mx-auto h-[32rem] w-full max-w-[calc(var(--container-sheet)-1.5rem)] overflow-clip rounded-panel text-panel sm:h-[37rem] lg:h-auto">
              <PlantView set="hero" state={plant} surface={surface} turn={turn} focus={step.id} roofOpen={roofOpen} priority className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 lg:p-6 [&_:is(a,button)]:pointer-events-auto">
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-[1.375rem] bg-ink px-4 py-2.5 ring-1 ring-ink-line max-sm:[&_ul]:flex-col max-sm:[&_ul]:gap-1"><FlowKey /></div>
                  {ready && (
                    <div className="flex gap-2">
                      {whole && (
                        <button type="button" onClick={() => setRoofOpen((o) => !o)} className={`hidden min-h-11 px-5 text-note font-medium sm:block ${control.float}`}>
                          {roofOpen ? "Close the roof" : "Lift the roof"}
                        </button>
                      )}
                      <TurnButtons turn={turn} float />
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-3 lg:gap-0">
                  <div aria-live="polite" className="lg:absolute lg:top-1/2 lg:right-6 lg:w-80 lg:-translate-y-1/2">
                    <div key={step.id} className={`hero-card rounded-[1.375rem] bg-panel p-4 text-ink lg:p-7 ${whole ? "lg:hidden" : ""}`}>
                      <p className="type-label mb-3 hidden text-action lg:block">Stop {at + 1} of {heroSteps.length}</p>
                      <h2 className="type-title text-title lg:text-[1.875rem]">{step.name}</h2>
                      <p className="mt-1 text-muted lg:mt-3">{step.text}</p>
                      {step.href && <ButtonLink href={step.href} look="outline" className="mt-6 min-h-11! px-5! py-2! text-note! max-lg:hidden!">{step.link}</ButtonLink>}
                    </div>
                  </div>
                  <div role="group" aria-label="Follow the heat through the site" className="mx-auto flex w-full max-w-4xl items-center gap-1 rounded-full bg-ink p-1.5 ring-1 ring-ink-line">
                    {heroSteps.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={i === at}
                        onClick={() => setAt(i)}
                        className="group/s flex min-h-11 flex-auto items-center justify-center gap-2.5 rounded-full px-2 text-note font-medium whitespace-nowrap text-mist transition-colors hover:text-panel aria-pressed:bg-action aria-pressed:text-panel"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink-raised font-mono text-panel transition-colors group-aria-pressed/s:bg-panel group-aria-pressed/s:text-ink">{i + 1}</span>
                        <span className="max-md:sr-only">{s.name}</span>
                      </button>
                    ))}
                    <button type="button" aria-label="Next stop" onClick={() => setAt((at + 1) % heroSteps.length)} className="grid size-11 shrink-0 place-items-center rounded-full bg-panel text-ink transition-colors hover:bg-sky">
                      <svg width="16" height="14" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M0 6h12M7.5 1.2 12.3 6l-4.8 4.8" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
