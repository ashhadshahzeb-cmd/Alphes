"use client";
import { useState } from "react";
import { ButtonLink } from "../ui/button";
import { Still } from "../ui/still";
import { strengths } from "./content";

/** Five topics, one open at a time. The picture follows the open topic. */
export function Strengths() {
  const [open, setOpen] = useState(0);
  return (
    <section id="strengths" aria-labelledby="strengths-title" className="bg-panel">
      <div className="sheet section-y">
        <h2 id="strengths-title" className="type-head text-heading">Strengths</h2>
        <p className="mt-3 max-w-[48ch] text-lead text-muted">Five reasons an engineering team would shortlist a supplier.</p>
        <div className="grid-12 mt-10 gap-y-6 lg:mt-14">
          <div className="relative col-span-12 aspect-4/3 overflow-clip rounded-panel bg-linear-to-br from-steel to-line lg:order-2 lg:col-span-7 lg:aspect-auto lg:min-h-150">
            {strengths.map((s, i) => (
              <Still key={s.title} name={s.still} alt="" sizes="(min-width: 64rem) 55vw, 95vw" className={`absolute inset-0 size-full object-contain transition duration-500 ease-settle ${i === open ? "" : "translate-y-4 opacity-0"}`} />
            ))}
          </div>
          <ol className="col-span-12 lg:order-1 lg:col-span-5 lg:pr-8">
            {strengths.map((s, i) => {
              const on = i === open;
              return (
                <li key={s.title} className={`relative border-l-4 pl-6 transition-colors duration-300 lg:pl-8 ${on ? "border-action" : "border-line"}`}>
                  <h3 className={i ? "border-t border-line" : ""}>
                    <button type="button" aria-expanded={on} aria-controls={`strength-${i}`} onClick={() => setOpen(i)} className={`flex min-h-16 w-full items-center text-left transition-colors ${on ? "type-title pt-5 pb-1 text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] leading-tight" : "type-label text-ink hover:text-action"}`}>
                      {s.title}
                    </button>
                  </h3>
                  <div id={`strength-${i}`} inert={!on} className={`grid transition-[grid-template-rows,opacity] duration-400 ease-settle ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-[42ch] pt-2 text-muted">{s.text}</p>
                      <ButtonLink href={s.href} className="mx-1 mt-5 mb-7">{s.link}</ButtonLink>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
