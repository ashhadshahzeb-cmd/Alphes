"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import { ButtonLink } from "../ui/button";
import { DraftTag } from "../ui/tag";
import { buyers } from "./content";

/** A conversation per buyer group: their engineer asks, ALPHES answers with a document. */
export function CoInnovation() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const last = buyers.length - 1;
    const after = at === last ? 0 : at + 1;
    const before = at === 0 ? last : at - 1;
    const next = { ArrowRight: after, ArrowDown: after, ArrowLeft: before, ArrowUp: before, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setAt(next);
    tabs.current[next]?.focus();
  };
  return (
    <section aria-labelledby="co-title" className="bg-panel px-3 pb-[clamp(3rem,6vw,6rem)] sm:px-5">
      <div className="on-ink grid-12 mx-auto max-w-[calc(var(--container-sheet)-1.5rem)] gap-y-10 rounded-panel bg-ink p-5 py-10 text-panel sm:p-10 lg:p-14">
        <div className="col-span-12 flex flex-col lg:col-span-5">
          <h2 id="co-title" className="type-head text-heading whitespace-nowrap xl:text-display">Co-innovation</h2>
          <p className="mt-5 max-w-[34ch] text-lead text-mist">Your engineers bring the questions. The design starts from them.</p>
          <div role="tablist" aria-label="Buyer groups" aria-orientation="vertical" onKeyDown={onKeyDown} className="mt-8 border-b border-ink-line lg:mt-14">
            {buyers.map((b, i) => (
              <button
                key={b.name}
                ref={(el) => void (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={`buyer-tab-${i}`}
                aria-controls={`buyer-${i}`}
                aria-selected={i === at}
                tabIndex={i === at ? 0 : -1}
                onClick={() => setAt(i)}
                className="group/t flex w-full items-center gap-4 border-t border-ink-line py-4 text-left text-mist transition-colors hover:text-panel aria-selected:text-panel lg:py-5"
              >
                <span className="type-head text-[clamp(1.5rem,1.1rem+1.5vw,2.375rem)] leading-tight transition-transform duration-400 ease-settle group-aria-selected/t:translate-x-1">{b.name}</span>
                <span aria-hidden="true" className="ml-auto grid size-10 shrink-0 place-items-center rounded-full border border-ink-line transition-colors group-aria-selected/t:border-action group-aria-selected/t:bg-action">
                  <svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M0 6h12M7.5 1.2 12.3 6l-4.8 4.8" /></svg>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-8 hidden lg:mt-auto lg:block lg:pt-10"><ButtonLink href="/capabilities/co-innovation" look="outline-on-ink">How co-innovation works</ButtonLink></div>
        </div>
        <div className="col-span-12 lg:col-span-7 lg:pl-8">
          {buyers.map((b, i) => (
            <div key={b.name} role="tabpanel" id={`buyer-${i}`} aria-labelledby={`buyer-tab-${i}`} hidden={i !== at} className="h-full rounded-[calc(var(--radius-panel)-0.25rem)] bg-linear-to-b from-deep to-ink-raised p-4 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="type-title text-title">{b.intent}</p>
                <DraftTag onInk />
              </div>
              <dl className="mt-6 space-y-4">
                {b.rows.map(([question, answer], n) => (
                  <div key={question} className="space-y-3">
                    <dt className="chat max-w-[85%] origin-bottom-left sm:max-w-[70%]" style={{ animationDelay: `${n * 260}ms` }}>
                      <span className={n ? "sr-only" : "mb-1.5 block pl-4 text-note text-mist"}>{b.asker}{n ? ": " : ""}</span>
                      <span className="type-title block w-fit rounded-[1.5rem] rounded-bl-md bg-panel px-5 py-3.5 text-lead leading-snug text-ink">{question}</span>
                    </dt>
                    <dd className="chat ml-auto max-w-[85%] origin-bottom-right sm:max-w-[70%]" style={{ animationDelay: `${n * 260 + 130}ms` }}>
                      <span className={n ? "sr-only" : "mb-1.5 block pr-4 text-right text-note text-mist"}>ALPHES would provide{n ? ": " : ""}</span>
                      <span className="ml-auto block w-fit rounded-[1.5rem] rounded-br-md bg-action px-5 py-3.5">{answer}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div className="col-span-12 lg:hidden"><ButtonLink href="/capabilities/co-innovation" look="outline-on-ink">How co-innovation works</ButtonLink></div>
      </div>
    </section>
  );
}
