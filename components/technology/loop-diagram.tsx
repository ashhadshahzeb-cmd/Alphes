"use client";
import { useState } from "react";
import { usePaused } from "@/lib/motion";
import { SampleTag } from "../ui/tag";
import { PauseButton } from "../ui/turn-buttons";
import { UnitSwitch, Value } from "../ui/units";
import { stations } from "./content";

/** Position along the heat path, 0 to 1, for each station. */
const along = [0.09, 0.29, 0.5, 0.71, 0.91];
const HOT = 0.26, COLD = 0.74, MID = 0.5, SPLIT = 0.026;

type Point = readonly [number, number];
/** One drawing, two orientations. Heat travels right on wide screens and down on phones. */
const layouts = {
  wide: { w: 1200, h: 360, at: ([u, v]: Point): Point => [u * 1200, v * 360], box: [118, 236] as Point, show: "hidden md:block" },
  tall: { w: 350, h: 640, at: ([u, v]: Point): Point => [(1 - v) * 350, u * 640], box: [236, 66] as Point, show: "md:hidden" },
} as const;

/** Each loop is a hot half and a cold half that meet inside the exchangers. */
const [chip, , cdu, , cooler] = along as [number, number, number, number, number];
const loops = [
  { cold: [[cdu - SPLIT, MID], [cdu - SPLIT, COLD], [chip, COLD], [chip, MID]], hot: [[chip, MID], [chip, HOT], [cdu - SPLIT, HOT], [cdu - SPLIT, MID]] },
  { cold: [[cooler, MID], [cooler, COLD], [cdu + SPLIT, COLD], [cdu + SPLIT, MID]], hot: [[cdu + SPLIT, MID], [cdu + SPLIT, HOT], [cooler, HOT], [cooler, MID]] },
] as const;

export function LoopDiagram() {
  const [current, setCurrent] = useState(0);
  const paused = usePaused();
  const s = stations[current]!;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3"><UnitSwitch /><PauseButton /><SampleTag /></div>
      <div className="mt-6 rounded-panel bg-panel p-3 lg:p-6">
        {Object.entries(layouts).map(([name, l]) => (
          <svg key={name} viewBox={`0 0 ${l.w} ${l.h}`} className={`h-auto w-full ${l.show}`} aria-hidden="true" fill="none">
            {loops.flatMap((loop, i) => (["cold", "hot"] as const).map((side) => {
              const d = `M${loop[side].map((p) => l.at(p).join(" ")).join("L")}`;
              return (
                <g key={`${i}${side}`} strokeLinejoin="round">
                  <path d={d} stroke={side === "hot" ? "var(--color-return)" : "var(--color-supply)"} strokeWidth="12" />
                  <path d={d} stroke="var(--color-panel)" strokeWidth="3" strokeDasharray="10 26" className="loop-flow" style={paused ? { animationPlayState: "paused" } : undefined} />
                </g>
              );
            }))}
            {stations.map((st, i) => {
              const [x, y] = l.at([along[i]!, MID]);
              const [w, h] = l.box;
              const on = i === current;
              return (
                <g key={st.id} onClick={() => setCurrent(i)} className="cursor-pointer">
                  <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="16" fill="var(--color-action)" fillOpacity={on ? 0.1 : 0} stroke={on ? "var(--color-action)" : "var(--color-ink)"} strokeWidth={on ? 3 : 1.25} />
                  <rect x={x - 19} y={y - 19} width="38" height="38" rx="19" fill={on ? "var(--color-action)" : "var(--color-panel)"} stroke="var(--color-ink)" strokeWidth="1.25" />
                  <text x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="600" fill={on ? "var(--color-steel)" : "var(--color-ink)"} className="font-mono">{i + 1}</text>
                </g>
              );
            })}
          </svg>
        ))}
      </div>
      <div className="grid-12 gap-y-6 pt-6">
        <ol className="col-span-12 lg:col-span-5">
          {stations.map((st, i) => (
            <li key={st.id} className="border-b border-line">
              <button type="button" aria-pressed={i === current} onClick={() => setCurrent(i)} className={`flex min-h-13 w-full items-center gap-4 rounded-edge px-4 text-left hover:bg-panel focus-visible:-outline-offset-2 ${i === current ? "bg-action! text-panel" : ""}`}>
                <span className="font-mono">{i + 1}</span><span className="type-title text-lead">{st.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <div aria-live="polite" className="col-span-12 lg:col-span-6 lg:col-start-7">
          <h3 className="type-head text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] leading-tight">{s.name}</h3>
          <p className="mt-3 min-h-28 max-w-[54ch] text-lead">{s.text}</p>
          <dl className="mt-5 grid grid-cols-3 border-y border-ink py-4">
            <div><dt className="text-note text-muted">Part of</dt><dd className="font-semibold">{s.loop}</dd></div>
            <div><dt className="flex items-center gap-2 text-note text-muted"><span aria-hidden="true" className="h-1.5 w-4 bg-supply" />Coldest</dt><dd className="type-title text-title"><Value value={{ value: s.cold, unit: "degC" }} /></dd></div>
            <div><dt className="flex items-center gap-2 text-note text-muted"><span aria-hidden="true" className="h-1.5 w-4 bg-return" />Warmest</dt><dd className="type-title text-title"><Value value={{ value: s.hot, unit: "degC" }} /></dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
