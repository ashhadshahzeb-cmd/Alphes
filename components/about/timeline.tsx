"use client";
import { useState } from "react";
import { Still } from "../ui/still";
import { story } from "./content";

/** The company story, one year at a time. All years share one grid cell, so the page does not move when the year changes. */
export function Timeline() {
  const [at, setAt] = useState(0);
  return (
    <div data-timeline>
      <div className="grid items-stretch gap-x-(--space-column-gap) gap-y-8 lg:grid-cols-2">
        <div className="grid" aria-live="polite">
          {story.map((s, i) => (
            <div key={s.year} className={`col-start-1 row-start-1 flex flex-col justify-between gap-6 transition-[opacity,translate,visibility] duration-500 ease-settle ${i === at ? "" : `invisible opacity-0 ${i < at ? "-translate-y-4" : "translate-y-4"}`}`}>
              <p className="type-head text-[clamp(6.5rem,4rem+11vw,15rem)] leading-[0.95] text-action">{s.year}</p>
              <div>
                <h3 className="type-title max-w-[24ch] text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.15]">{s.title}</h3>
                <p className="mt-3 max-w-[44ch] text-lead text-muted">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="relative min-h-72 overflow-clip rounded-panel bg-linear-to-br from-steel to-line sm:min-h-104 lg:min-h-136">
          {story.map((s, i) => (
            <div key={s.year} className={`absolute inset-0 p-4 transition-[opacity,translate] duration-600 ease-settle lg:p-10 ${i === at ? "" : `opacity-0 ${i < at ? "-translate-x-6" : "translate-x-6"}`}`}>
              <Still name={s.still} alt="" sizes="(min-width: 64rem) 50vw, 100vw" className="size-full object-contain" />
            </div>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Choose a year" className="relative mt-10 grid grid-cols-5">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-line" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left bg-action transition-transform duration-600 ease-settle" style={{ transform: `scaleX(${(at + 1) / story.length})` }} />
        {story.map((s, i) => (
          <button key={s.year} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="type-title min-h-14 pt-3 text-left text-[1.0625rem] text-muted sm:text-title transition-colors hover:text-ink aria-pressed:text-action">{s.year}</button>
        ))}
      </div>
    </div>
  );
}
