"use client";
import { createContext, useCallback, useContext, useId, useSyncExternalStore, type ReactNode } from "react";
import { formatQuantity, type Quantity, type UnitSystem } from "@/lib/units";

const KEY = "units";
const listeners = new Set<() => void>();
let fallback: UnitSystem = "metric";

function read(): UnitSystem {
  try {
    return sessionStorage.getItem(KEY) === "imperial" ? "imperial" : "metric";
  } catch {
    return fallback;
  }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const UnitsContext = createContext<{ system: UnitSystem; setSystem: (s: UnitSystem) => void }>({ system: "metric", setSystem: () => {} });

/** Remembers metric or imperial for the length of the visit. */
export function UnitsProvider({ children }: { children: ReactNode }) {
  const system = useSyncExternalStore(subscribe, read, () => "metric" as const);
  const setSystem = useCallback((next: UnitSystem) => {
    fallback = next;
    try {
      sessionStorage.setItem(KEY, next);
    } catch {
      // Storage can be blocked. The choice then lasts until the page reloads.
    }
    listeners.forEach((l) => l());
  }, []);
  return <UnitsContext value={{ system, setSystem }}>{children}</UnitsContext>;
}

export const useUnits = () => useContext(UnitsContext);

export function Value({ value }: { value: Quantity | string }) {
  const { system } = useUnits();
  return <>{typeof value === "string" ? value : formatQuantity(value, system)}</>;
}

export function UnitSwitch({ className = "" }: { className?: string }) {
  const { system, setSystem } = useUnits();
  const group = useId(); // More than one switch can be on a page.
  return (
    <fieldset className={`flex w-fit items-center rounded-full border border-ink/30 bg-panel p-1 ${className}`}>
      <legend className="sr-only">Units</legend>
      {(["metric", "imperial"] as const).map((s) => (
        <label
          key={s}
          className="flex min-h-9 cursor-pointer items-center rounded-full px-4 text-note font-medium has-checked:bg-ink has-checked:text-panel has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
        >
          <input type="radio" name={group} value={s} checked={system === s} onChange={() => setSystem(s)} className="sr-only" />
          {s === "metric" ? "Metric" : "Imperial"}
        </label>
      ))}
    </fieldset>
  );
}
