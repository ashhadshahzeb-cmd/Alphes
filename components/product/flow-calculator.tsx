"use client";
import { useId, useState } from "react";
import { formatQuantity } from "@/lib/units";
import { UnitSwitch, useUnits } from "../ui/units";

/** Approximate liquid properties near 35 °C. Density in kg/L, specific heat in kJ/(kg K). */
const fluids = {
  pg25: { label: "25% propylene glycol", density: 1.014, heat: 3.94 },
  water: { label: "Water", density: 0.994, heat: 4.18 },
} as const;

/** Q = flow x density x specific heat x temperature rise, solved for flow. */
export function flowForLoad(kw: number, rise: number, fluid: keyof typeof fluids): number {
  const { density, heat } = fluids[fluid];
  return (kw / (density * heat * rise)) * 60;
}

export function FlowCalculator() {
  const id = useId();
  const { system } = useUnits();
  const [load, setLoad] = useState("800");
  const [rise, setRise] = useState(10);
  const [fluid, setFluid] = useState<keyof typeof fluids>("pg25");
  const kw = Number(load);
  const valid = load.trim() !== "" && Number.isFinite(kw) && kw > 0 && kw <= 100000;
  const { density, heat } = fluids[fluid];
  return (
    <div className="grid-12 items-start gap-y-8 rounded-panel bg-panel p-5 lg:p-10">
      <form className="col-span-12 grid gap-6 lg:col-span-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={`${id}l`} className="block font-semibold">Heat load, kW</label>
          <input id={`${id}l`} inputMode="decimal" value={load} onChange={(e) => setLoad(e.target.value)} aria-invalid={!valid} aria-describedby={valid ? undefined : `${id}e`} className="mt-1.5 min-h-12 w-full rounded-edge border border-ink/40 bg-panel px-4 font-mono" />
          {!valid && <p id={`${id}e`} className="mt-1.5 font-medium text-error">Enter a load between 1 and 100,000 kW.</p>}
        </div>
        <div>
          <label htmlFor={`${id}r`} className="flex justify-between font-semibold">
            Coolant temperature rise <span className="font-mono font-normal">{formatQuantity({ value: rise, unit: "K" }, system)}</span>
          </label>
          <input id={`${id}r`} type="range" min={5} max={20} step={1} value={rise} onChange={(e) => setRise(Number(e.target.value))} className="mt-2 h-11 w-full accent-ink" />
        </div>
        <div>
          <label htmlFor={`${id}f`} className="block font-semibold">Coolant</label>
          <select id={`${id}f`} value={fluid} onChange={(e) => setFluid(e.target.value as keyof typeof fluids)} className="mt-1.5 min-h-12 w-full rounded-edge border border-ink/40 bg-panel px-4">
            {Object.entries(fluids).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
          </select>
        </div>
      </form>
      <div className="col-span-12 lg:col-span-5 lg:col-start-8">
        <p className="font-semibold">Flow needed</p>
        <output className="mt-1 block font-mono text-[clamp(2rem,1.3rem+2.6vw,3.25rem)] leading-tight tracking-tight" aria-live="polite">
          {valid ? formatQuantity({ value: flowForLoad(kw, rise, fluid), unit: "lpm" }, system) : "No result"}
        </output>
        <p className="mt-4 max-w-[46ch] text-muted">
          Flow equals load divided by density, specific heat and temperature rise. This uses {density} kg/L and {heat} kJ/(kg·K). It is a first estimate, not a selection.
        </p>
        <UnitSwitch className="mt-5" />
      </div>
    </div>
  );
}
