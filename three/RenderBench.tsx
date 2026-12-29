"use client";
import { useRef } from "react";
import type { Drive } from "./Model";
import { models } from "./models";
import { plantViews, type PlantFocus } from "./models/plant";
import type { ScreenPoints, View } from "./rig";
import type { Turn } from "./turn";
import { PlantScene, ProductScene } from "./scenes";
import { plantAmount, plantView, productAmount, productView, sequenceSpread, sequenceView, type Layout } from "./views";

declare global {
  interface Window {
    __still?: { ready: boolean; anchors: Record<string, [number, number]> };
  }
}

/** Draws one settled frame of a scene for the still renderer. */
export function RenderBench({ scene, state, layout: layoutName, set }: { scene: string; state: string; layout: string; set: string }) {
  const layout: Layout = layoutName === "tall" ? "tall" : "wide";
  const isPlant = scene === "plant";
  const model = models[scene];
  const focus = (state in plantViews ? state : "overview") as PlantFocus;
  const open = state === "exploded";
  const sequence = layoutName === "wide" || layoutName === "tall";
  const view = useRef<View>(isPlant || !model ? plantView(focus, layout, set === "hero" ? "hero" : "plant") : sequence ? sequenceView(model, open, layout) : productView(model, open));
  const drive = useRef<Drive>({
    amount: isPlant ? plantAmount(focus, true) : productAmount(open ? 1 : 0),
    flow: isPlant ? 0.6 : 0.25,
    spread: !isPlant && sequence ? sequenceSpread(layout) : 1,
    snap: true,
  });
  const turn = useRef<Turn>({ azimuth: 0, polar: 0, dragging: false });
  const anchors = useRef<Record<string, [number, number]>>({});
  const common = {
    active: true, view, drive, turn, snap: true,
    onFail: () => {},
    onReady: () => setTimeout(() => (window.__still = { ready: true, anchors: anchors.current }), 250),
  };
  const onPoints = (points: ScreenPoints, w: number, h: number) => {
    points.forEach((p, id) => (anchors.current[id] = [+(p.x / w).toFixed(4), +(p.y / h).toFixed(4)]));
  };
  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <style>{"html,body{background:transparent!important}"}</style>
      {isPlant ? <PlantScene {...common} /> : model ? <ProductScene {...common} model={model} onPoints={onPoints} /> : <p>Unknown scene</p>}
    </div>
  );
}
