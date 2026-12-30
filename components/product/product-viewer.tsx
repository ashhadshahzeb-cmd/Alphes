"use client";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ProductComponent } from "@/lib/products.types";
import { useStage } from "@/lib/render-mode";
import { restingTurn } from "@/three/turn";
import { control } from "../ui/button";
import { Still, stillData } from "../ui/still";
import { TurnButtons } from "../ui/turn-buttons";

const ProductStage = lazy(() => import("@/three/stages/ProductStage"));

type Point = { x: number; y: number };
const GAP = 40;
const EDGE = 22;

/** Pushes markers apart and keeps them inside the frame. Each one keeps a line to its part. */
function spread(targets: Map<string, Point>, width: number, height: number): Map<string, Point> {
  const placed = new Map([...targets].map(([id, p]) => [id, { ...p }]));
  const all = [...placed.values()];
  for (let pass = 0; pass < 14; pass++) {
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i]!, b = all[j]!;
        const dx = b.x - a.x || 0.01, dy = b.y - a.y || 0.01;
        const d = Math.hypot(dx, dy);
        if (d >= GAP) continue;
        const push = (GAP - d) / 2 / d;
        a.x -= dx * push; a.y -= dy * push;
        b.x += dx * push; b.y += dy * push;
      }
    }
    for (const p of all) {
      p.x = Math.min(width - EDGE, Math.max(EDGE, p.x));
      p.y = Math.min(height - EDGE, Math.max(EDGE, p.y));
    }
  }
  return placed;
}

export function ProductViewer({ slug, name, parts }: { slug: string; name: string; parts: readonly ProductComponent[] }) {
  const frame = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, { button: HTMLButtonElement; line: SVGLineElement | null }>());
  const turn = useRef(restingTurn());
  const [exploded, setExploded] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const { mode, mount, active, ready, onReady, onFail } = useStage(frame);

  const place = (points: ReadonlyMap<string, Point>, width: number, height: number) => {
    const targets = new Map(parts.flatMap((p) => { const at = points.get(p.id); return at ? [[p.id, at] as const] : []; }));
    for (const [id, at] of spread(targets, width, height)) {
      const marker = markers.current.get(id);
      const target = targets.get(id);
      if (!marker || !target) continue;
      marker.button.style.transform = `translate(${at.x - 22}px, ${at.y - 22}px)`;
      marker.button.style.visibility = "visible";
      marker.line?.setAttribute("x1", String(at.x));
      marker.line?.setAttribute("y1", String(at.y));
      marker.line?.setAttribute("x2", String(target.x));
      marker.line?.setAttribute("y2", String(target.y));
    }
  };

  // Until live 3D is drawing, and whenever it is off, markers sit on the still.
  useEffect(() => {
    const el = frame.current;
    const anchors = stillData(`${slug}-exploded`)?.anchors;
    if (!el || !anchors || ready) return;
    const layout = () => {
      const { clientWidth: w, clientHeight: h } = el;
      place(new Map(Object.entries(anchors).map(([id, [x = 0, y = 0]]) => [id, { x: x * w, y: y * h }])), w, h);
    };
    layout();
    const resize = new ResizeObserver(layout);
    resize.observe(el);
    return () => resize.disconnect();
  });

  const choose = (id: string) => {
    setExploded(true);
    setSelected((s) => (s === id ? null : id));
  };

  return (
    <div className="grid-12 gap-y-8">
      <div className="col-span-12 lg:col-span-8">
        <div ref={frame} className="relative aspect-4/3 overflow-clip rounded-panel bg-panel" data-stage="product" data-ready={ready} data-mode={mode}>
          <div className={`transition-opacity duration-500 ${ready ? "opacity-0" : ""}`}>
            {(["exploded", "closed"] as const).map((state) => (
              <Still
                key={state}
                name={`${slug}-${state}`}
                alt={(state === "exploded") === exploded ? (exploded ? `${name}, taken apart to show its main parts.` : `${name}, assembled.`) : ""}
                sizes="(min-width: 64rem) 66vw, 100vw"
                className={`absolute inset-0 size-full object-contain ${(state === "exploded") === exploded ? "" : "invisible"}`}
              />
            ))}
          </div>
          {mount && (
            <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "" : "opacity-0"}`}>
              <Suspense fallback={null}>
                <ProductStage slug={slug} surface={frame} turn={turn} exploded={exploded} active={active} onReady={onReady} onFail={onFail} onPoints={place} />
              </Suspense>
            </div>
          )}
          <div className={exploded ? "" : "invisible"}>
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
              {parts.map((p) => (
                <line key={p.id} data-line={p.id} stroke="var(--color-ink)" strokeWidth="1.25" ref={(el) => { const m = markers.current.get(p.id); if (m) m.line = el; }} />
              ))}
            </svg>
            {parts.map((p, i) => (
              <button
                key={p.id}
                type="button"
                data-marker={p.id}
                aria-pressed={selected === p.id}
                aria-label={`${i + 1}. ${p.name}`}
                onClick={() => choose(p.id)}
                ref={(el) => { if (el) markers.current.set(p.id, { button: el, line: el.parentElement?.querySelector<SVGLineElement>(`[data-line="${p.id}"]`) ?? null }); else markers.current.delete(p.id); }}
                style={{ visibility: "hidden" }}
                className="group/m absolute top-0 left-0 grid size-11 place-items-center"
              >
                <span className="grid size-8 place-items-center rounded-edge border border-ink bg-panel font-mono text-note font-medium transition-colors group-hover/m:border-action group-hover/m:bg-action group-hover/m:text-panel group-aria-pressed/m:border-action group-aria-pressed/m:bg-action group-aria-pressed/m:text-panel">{i + 1}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-3">
          <button type="button" aria-pressed={exploded} onClick={() => setExploded((e) => !e)} className={`min-h-11 px-5 font-medium ${control.light}`}>
            {exploded ? "Put it together" : "Take it apart"}
          </button>
          {ready && (
            <div className="flex items-center gap-3">
              <span className="hidden text-note text-muted sm:inline">Drag to rotate</span>
              <TurnButtons turn={turn} />
            </div>
          )}
        </div>
      </div>
      <div className="col-span-12 lg:col-span-4">
        <h2 className="type-title text-title">Components</h2>
        <ol className="mt-4 border-b border-line">
          {parts.map((p, i) => (
            <li key={p.id} className={`border-t border-line transition-colors ${selected === p.id ? "bg-panel" : ""}`}>
              <button type="button" aria-pressed={selected === p.id} onClick={() => choose(p.id)} className="grid w-full grid-cols-[2.25rem_1fr] px-2 py-3.5 text-left hover:bg-panel">
                <span aria-hidden="true" className="pt-0.5"><span className={`grid size-6 place-items-center rounded-edge border border-ink font-mono text-note ${selected === p.id ? "border-action! bg-action text-panel" : ""}`}>{i + 1}</span></span>
                <span>
                  <span className="block font-semibold">{p.name}</span>
                  <span className="block text-muted">{p.role}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
