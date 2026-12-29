"use client";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { useStage } from "@/lib/render-mode";
import { restingTurn } from "@/three/turn";
import { PlantView } from "../home/plant";
import { TurnButtons } from "../ui/turn-buttons";
import { systemParts, type SystemPart } from "./content";

/** The whole plant in 3D. Choosing a part moves the camera to it. */
export function SystemView() {
  const surface = useRef<HTMLElement>(null);
  const turn = useRef(restingTurn());
  const [part, setPart] = useState<SystemPart["id"]>("data-hall");
  const stage = useRef<HTMLDivElement>(null);
  const plant = useStage(stage, true);
  const { mode, ready } = plant;
  return (
    <section ref={surface} id="system" aria-labelledby="system-title" data-stage="plant" data-ready={ready} className="plant on-ink relative bg-deep text-panel">
      <PlantView stage={stage} state={plant} surface={surface} turn={turn} focus={part} className="sticky top-0 h-(--plant-stage) overflow-clip" />
      <div className="pointer-events-none relative -mt-(--plant-stage) [&_:is(a,button)]:pointer-events-auto">
        <div aria-hidden="true" className="h-[calc(var(--plant-stage)*0.46)] lg:hidden" />
        <div className="sheet grid-12 lg:min-h-svh lg:content-center lg:pt-(--size-header-compact)">
          <div className="pointer-events-auto relative col-span-12 -mx-(--space-gutter) border-t border-ink-line bg-ink px-(--space-gutter) pt-8 pb-14 lg:col-span-5 lg:col-start-8 lg:mx-0 lg:rounded-panel lg:border lg:bg-ink/95 lg:p-8 xl:p-10">
            <h2 id="system-title" className="type-head text-[clamp(1.875rem,1.35rem+1.5vw,2.75rem)] leading-[1.06]">How the system fits together</h2>
            <PartPicker part={part} onPick={setPart} live={mode !== "static"} />
          </div>
        </div>
        {ready && (
          <div className="absolute bottom-20 left-(--space-gutter) hidden lg:block"><TurnButtons turn={turn} onInk /></div>
        )}
      </div>
    </section>
  );
}

function PartPicker({ part, onPick, live }: { part: SystemPart["id"]; onPick: (id: SystemPart["id"]) => void; live: boolean }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const at = systemParts.findIndex((p) => p.id === part);
    const last = systemParts.length - 1;
    const next = { ArrowDown: at === last ? 0 : at + 1, ArrowRight: at === last ? 0 : at + 1, ArrowUp: at === 0 ? last : at - 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onPick(systemParts[next]!.id);
    tabs.current[next]?.focus();
  };
  return (
    <>
      <div role="tablist" aria-label="Parts of the system" onKeyDown={onKeyDown} className="mt-6 grid grid-cols-2 gap-2">
        {systemParts.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => void (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-controls={`panel-${p.id}`}
            aria-selected={part === p.id}
            tabIndex={part === p.id ? 0 : -1}
            onClick={() => onPick(p.id)}
            className="type-title min-h-13 rounded-edge border border-ink-line px-4 text-left text-panel transition-colors hover:bg-ink-raised focus-visible:-outline-offset-4 aria-selected:border-panel aria-selected:bg-panel aria-selected:text-ink"
          >
            {p.name}
          </button>
        ))}
      </div>
      {systemParts.map((p) => (
        <div key={p.id} role="tabpanel" id={`panel-${p.id}`} aria-labelledby={`tab-${p.id}`} hidden={part !== p.id} className="mt-6">
          <p className="max-w-[52ch]">{p.text}</p>
          <dl className="mt-5">
            {([["Takes in", p.takesIn], ["Gives out", p.givesOut]] as const).map(([label, value]) => (
              <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-ink-line py-2.5">
                <dt className="text-mist">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/products/${p.product.slug}`} className="link mt-2 inline-flex min-h-11 items-center font-semibold">
            {p.product.label}
          </Link>
        </div>
      ))}
      <p className="sr-only">{live ? "Choosing a part moves the camera to it." : "Choosing a part shows a picture of it."}</p>
    </>
  );
}
