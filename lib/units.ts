/** Numbers and units stay separate so values can be filtered, compared and converted. */
export type Unit = "kW" | "mm" | "kg" | "degC" | "K" | "V" | "Hz" | "lpm" | "m3h" | "kPa" | "um" | "dBA";

export type Quantity =
  | { readonly value: number; readonly unit: Unit }
  | { readonly min: number; readonly max: number; readonly unit: Unit };

export type UnitSystem = "metric" | "imperial";

type Display = { label: string; convert: (n: number) => number; step: number };

const same = (label: string, step = 0.1): Display => ({ label, convert: (n) => n, step });

const metric: Record<Unit, Display> = {
  kW: same("kW"),
  mm: same("mm", 1),
  kg: same("kg", 1),
  degC: same("°C"),
  K: same("K"),
  V: same("V", 1),
  Hz: same("Hz", 1),
  lpm: same("L/min", 1),
  m3h: same("m³/h", 1),
  kPa: same("kPa", 1),
  um: same("µm", 1),
  dBA: same("dB(A)", 1),
};

const imperial: Record<Unit, Display> = {
  ...metric,
  mm: { label: "in", convert: (n) => n / 25.4, step: 0.1 },
  kg: { label: "lb", convert: (n) => n * 2.20462, step: 1 },
  degC: { label: "°F", convert: (n) => n * 1.8 + 32, step: 1 },
  K: { label: "°F diff.", convert: (n) => n * 1.8, step: 0.1 },
  lpm: { label: "gpm", convert: (n) => n * 0.264172, step: 0.1 },
  m3h: { label: "cfm", convert: (n) => n * 0.588578, step: 1 },
  kPa: { label: "psi", convert: (n) => n * 0.145038, step: 0.1 },
};

const tables = { metric, imperial } as const;

function formatNumber(n: number, step: number): string {
  const digits = step >= 1 ? 0 : 1;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(Math.round(n / step) * step);
}

export function unitLabel(unit: Unit, system: UnitSystem): string {
  return tables[system][unit].label;
}

export function formatValue(q: Quantity, system: UnitSystem): string {
  const { convert, step } = tables[system][q.unit];
  if ("value" in q) return formatNumber(convert(q.value), step);
  return `${formatNumber(convert(q.min), step)} to ${formatNumber(convert(q.max), step)}`;
}

export function formatQuantity(q: Quantity, system: UnitSystem): string {
  return `${formatValue(q, system)} ${unitLabel(q.unit, system)}`;
}

export function rangeOf(q: Quantity): [number, number] {
  return "value" in q ? [q.value, q.value] : [q.min, q.max];
}
