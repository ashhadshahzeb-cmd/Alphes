"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Still } from "../ui/still";
import { DraftTag } from "../ui/tag";
import { figures } from "./content";

const looks = ["bg-deep text-panel", "bg-panel text-ink", "bg-action text-panel", "bg-steel text-ink", "bg-ink text-panel"] as const;
/** A counter that rolls from 0 to the value. The last wheel passes every number on the way, like a meter. */
function Counter({ value, run }: { value: number; run: boolean }) {
  const wheels = String(value).split("").map((_, n, all) => Math.floor(value / 10 ** (all.length - 1 - n)));
  return (
    <span aria-hidden="true" className="type-head flex h-[1em] overflow-clip text-[clamp(5.5rem,3rem+9vw,13rem)] leading-none tabular-nums">
      {wheels.map((steps, n) => (
        <span key={n} data-wheel={steps % 10} className="wheel flex flex-col" style={{ transform: `translateY(${run ? -steps : 0}em)` }}>
          {Array.from({ length: steps + 1 }, (_, k) => <span key={k} className="h-[1em]">{k % 10}</span>)}
        </span>
      ))}
    </span>
  );
}

/**
 * Five panels stacked like a deck, one open at a time. Scrolling opens them in turn until the visitor picks one.
 * Panels only move with transforms, so nothing on the page shifts.
 */
export function KeyFigures() {
  const [open, setOpen] = useState(0);
  // The first count waits until the deck is on screen.
  const [seen, setSeen] = useState(false);
  const deck = useRef<HTMLUListElement>(null);
  const picked = useRef(false);

  useEffect(() => {
    const watch = new IntersectionObserver((all) => all.at(-1)?.isIntersecting && setSeen(true), { threshold: 0.35 });
    watch.observe(deck.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = deck.current?.getBoundingClientRect();
      if (!r || picked.current || r.top > innerHeight || r.bottom < 0) return;
      // 0 when the deck is well in view, 1 shortly before it leaves.
      const start = innerHeight * 0.5, end = -r.height * 0.3;
      const share = (start - r.top) / (start - end);
      setOpen(Math.min(figures.length - 1, Math.max(0, Math.floor(share * figures.length))));
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const pick = (i: number) => {
    picked.current = true;
    setOpen(i);
  };

  return (
    <section aria-labelledby="figures-title" className="relative z-10 overflow-x-clip rounded-t-panel bg-accent">
      <div className="sheet pt-[clamp(3.5rem,6vw,6.5rem)] pb-[clamp(3.5rem,6vw,6rem)]">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h2 id="figures-title" className="type-head text-display">ALPHES in five figures</h2>
          <DraftTag>Sample figures, for ALPHES to confirm</DraftTag>
        </div>
        <ul ref={deck} className="deck relative mt-8 overflow-clip rounded-panel lg:mt-12">
          {figures.map((f, i) => {
            const on = i === open;
            return (
              <li key={f.still} data-open={on} style={{ "--i": i, "--after": i > open ? 1 : 0 } as CSSProperties} className={`deck-panel group/d absolute overflow-clip rounded-panel ${looks[i]}`}>
                <Still name={f.still} alt="" sizes="(min-width: 64rem) 50vw, 90vw" className={`deck-image absolute right-[2%] bottom-[2%] max-w-none ${i === 0 ? "w-[100%] lg:bottom-[8%] lg:w-[84%]" : "h-[46%] w-auto lg:h-[78%]"}`} />
                <div className="deck-body absolute inset-0 flex flex-col gap-3 p-5 pt-17 lg:justify-between lg:p-10 lg:pl-12">
                  <Counter value={f.value} run={on && seen} />
                  <p>
                    <span className="sr-only">{f.value} </span>
                    <span className="type-head block text-[clamp(2.25rem,1.5rem+2.4vw,4rem)] leading-none">{f.unit}</span>{" "}
                    <span className="mt-1 block text-lead lg:mt-2">{f.label}</span>
                  </p>
                </div>
                <button type="button" aria-pressed={on} onClick={() => pick(i)} onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)} className="absolute inset-0 text-left focus-visible:-outline-offset-8">
                  <span className="deck-tab type-title absolute top-0 left-0 flex h-17 items-center gap-4 px-5 text-title whitespace-nowrap">
                    <span aria-hidden="true" className="size-2.5 rounded-full bg-current" />{f.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
