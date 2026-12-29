import type { ModelDef } from "./model.types";
import { plantViews, type PlantFocus } from "./models/plant";
import type { View } from "./rig";

export type Layout = "wide" | "tall";

/** The hero stage is a wide, low window. The plant set fills a whole screen. */
export type ViewSet = "hero" | "plant";

/** Camera views for the plant. The parts leave room for the panel beside or below them. */
export function plantView(focus: PlantFocus, layout: Layout, set: ViewSet = "plant"): View {
  const { azimuth, polar, closed } = plantViews[focus];
  if (set === "hero") {
    const place =
      focus === "overview"
        ? layout === "wide" ? { area: [0.98, 0.93] as const, shift: [0, -0.055] as const } : { area: [1, 0.6] as const, shift: [0, -0.07] as const }
        : layout === "wide" ? { area: [0.6, 0.78] as const, shift: [-0.12, -0.03] as const } : { area: [1.05, 0.46] as const, shift: [0, -0.08] as const };
    return { azimuth, polar, ...closed, ...place };
  }
  const place =
    focus === "overview"
      ? layout === "wide"
        ? { area: [0.74, 0.7] as const, shift: [0.13, 0.13] as const }
        : { area: [1.02, 0.5] as const, shift: [0, 0.05] as const }
      : layout === "wide"
        ? { area: [0.55, 0.72] as const, shift: [-0.22, 0.05] as const }
        : { area: [1, 0.42] as const, shift: [0, -0.2] as const };
  return { azimuth: layout === "tall" && focus === "overview" ? azimuth + 0.12 : azimuth, polar, ...closed, ...place };
}

export function plantAmount(focus: PlantFocus, open: boolean) {
  return (id: string): number => {
    if (!open) return 0;
    if (id === "roof") return focus === "power" || focus === "heat-rejection" ? 0 : focus === "overview" ? 0.86 : 1.3;
    if (id === "near-wall") return focus === "power" || focus === "heat-rejection" ? 0 : 1;
    if (id === "power:enclosure" || id === "power:service-doors") return focus === "power" ? 1 : 0;
    return 0;
  };
}

/** Parts that only clear the way are ghosted or folded, in every exploded view. */
export function productAmount(open: number) {
  return (id: string): number => (id === "walls" ? 0 : open);
}

export function productView(model: ModelDef, open: boolean, area: readonly [number, number] = [0.9, 0.88]): View {
  const framing = open ? model.exploded : model.closed;
  return { azimuth: model.azimuth, polar: model.polar, ...framing, area, shift: [0, 0] };
}

/** Cooling unit sequence. The model sits between two label columns, or above one label on tall screens. */
export function sequenceView(model: ModelDef, open: boolean, layout: Layout): View {
  const base = productView(model, open);
  if (layout === "wide") return { ...base, area: open ? [0.54, 0.86] : [0.4, 0.74], shift: open ? [0.01, 0.045] : [0.04, 0.03] };
  const fit = open ? ([2.75, 3.6] as const) : base.fit;
  return { ...base, fit, area: [0.92, 0.52], shift: [0, -0.03] };
}
export const sequenceSpread = (layout: Layout) => (layout === "wide" ? 1 : 0.58);
