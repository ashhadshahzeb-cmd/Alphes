"use client";
import { lazy, Suspense, useMemo, useRef } from "react";
import { useStage } from "@/lib/render-mode";
import type { ProductComponent } from "@/lib/products.types";
import { control } from "../ui/button";
import { Still, StillPair, stillData } from "../ui/still";
import { FlowKey } from "../ui/flow-key";
import { PauseButton } from "../ui/turn-buttons";

const SequenceStage = lazy(() => import("@/three/stages/SequenceStage"));

/** Fixed places for each label on wide screens. Labels never move, so they can never collide. */
const slots: Record<string, string> = {
  controls: "lg:left-(--space-gutter) lg:top-[39%]",
  "heat-exchanger": "lg:left-(--space-gutter) lg:top-[62%]",
  manifold: "lg:right-(--space-gutter) lg:top-[17%]",
  filtration: "lg:right-(--space-gutter) lg:top-[42%]",
  pumps: "lg:right-(--space-gutter) lg:top-[66%]",
};
const alt = "Coolant distribution unit taken apart. The heat exchanger and control panel sit to the left of the open frame, the pumps and filter to the right, and the pipe manifold above.";

export function CoolingSequence({ parts }: { parts: readonly ProductComponent[] }) {
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const { mount, active, ready, onReady, onFail } = useStage(section);
  const order = useMemo(() => parts.map((p) => p.id), [parts]);

  return (
    <section ref={section} id="cooling-unit" aria-label="Inside the cooling unit" className="sequence relative bg-steel" data-stage="sequence" data-ready={ready}>
      <div ref={pin} className="sequence-pin group sticky top-0 h-svh min-h-[34rem] overflow-clip" data-phase="closed">
        <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-0" : ""}`}>
          <StillPair name="sequence-closed" alt="Coolant distribution unit, closed." className="size-full object-cover" />
        </div>
        {mount && (
          <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "" : "opacity-0"}`}>
            <Suspense fallback={null}>
              <SequenceStage section={section} pin={pin} order={order} active={active} onReady={onReady} onFail={onFail} />
            </Suspense>
          </div>
        )}

        <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${ready ? "" : "invisible"}`}>
          {parts.map((p) => (
            <g key={p.id}>
              <polyline data-line={p.id} fill="none" stroke="var(--color-ink)" strokeWidth="1.25" style={{ opacity: 0 }} />
              <rect data-dot={p.id} width="8" height="8" fill="var(--color-ink)" stroke="var(--color-steel)" strokeWidth="1.5" style={{ opacity: 0 }} />
            </g>
          ))}
        </svg>

        <div className="sheet absolute inset-x-0 top-0 pt-[calc(var(--size-header-compact)+clamp(1rem,4svh,2.75rem))]">
          <h2 className="type-head max-w-[12ch] text-heading">Inside the cooling unit</h2>
        </div>

        <div className="absolute inset-0 mx-auto max-w-(--container-sheet)">
          <ol className={ready ? "" : "invisible"}>
            {parts.map((p) => (
              <li
                key={p.id}
                data-label={p.id}
                style={{ opacity: 0 }}
                className={`absolute inset-x-(--space-gutter) bottom-24 border-t-2 border-ink bg-steel pt-3 lg:inset-x-auto lg:bottom-auto lg:w-64 lg:border-0 lg:bg-transparent lg:pt-0 xl:w-72 ${slots[p.id] ?? ""}`}
              >
                <h3 className="type-title text-title">{p.name}</h3>
                <p className="mt-1.5">{p.role}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="sheet absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-end lg:pb-9">
          <div className="min-w-0 opacity-0 transition-opacity duration-300 group-data-[phase=running]:opacity-100">
            <p className="type-title mb-2 max-w-[26ch] text-title">The unit closes and coolant flows.</p>
            <FlowKey onInk={false} />
          </div>
          <div className="flex gap-2 self-end">
            <PauseButton />
          <a href="#strengths" className={`inline-flex min-h-11 shrink-0 items-center self-end px-5 text-note font-medium ${control.light}`}>
            Skip this sequence
          </a>
          </div>
        </div>
      </div>

      <div className="sequence-still">
        <div className="sheet section-y">
          <h2 className="type-head max-w-[12ch] text-heading">Inside the cooling unit</h2>
          <LabelledStill slug="coolant-distribution-unit" parts={parts} />
        </div>
      </div>
    </section>
  );
}

/** Exploded still with numbers on the parts and a matching list. */
function LabelledStill({ slug, parts }: { slug: string; parts: readonly ProductComponent[] }) {
  const anchors = stillData(`${slug}-exploded`)?.anchors ?? {};
  return (
    <div className="mt-8 grid items-center gap-x-12 gap-y-8 lg:grid-cols-[3fr_2fr]">
      <div className="relative">
        <Still name={`${slug}-exploded`} alt={alt} sizes="(min-width: 64rem) 60vw, 100vw" className="h-auto w-full" />
        {parts.map((p, i) => {
          const at = anchors[p.id];
          return at ? (
            <span key={p.id} aria-hidden="true" style={{ left: `${at[0]! * 100}%`, top: `${at[1]! * 100}%` }} className="absolute grid size-7 -translate-1/2 place-items-center rounded-edge bg-ink font-mono text-note text-steel">
              {i + 1}
            </span>
          ) : null;
        })}
      </div>
      <ol>
        {parts.map((p, i) => (
          <li key={p.id} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-4">
            <span aria-hidden="true" className="font-mono">{i + 1}</span>
            <div>
              <h3 className="type-title text-title">{p.name}</h3>
              <p className="mt-1">{p.role}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
