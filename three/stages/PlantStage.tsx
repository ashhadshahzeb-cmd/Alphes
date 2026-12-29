"use client";
import { useEffect, useRef, type RefObject } from "react";
import type { Drive } from "../Model";
import type { PlantFocus } from "../models/plant";
import type { View } from "../rig";
import { PlantScene } from "../scenes";
import { useDragToTurn, type Turn } from "../turn";
import { plantAmount, plantView, type Layout, type ViewSet } from "../views";

export type PlantStageProps = {
  set: ViewSet;
  surface: RefObject<HTMLElement | null>;
  turn: RefObject<Turn>;
  focus: PlantFocus;
  roofOpen: boolean;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
};

export default function PlantStage({ set, surface, turn, focus, roofOpen, active, onReady, onFail }: PlantStageProps) {
  const view = useRef<View>(plantView(focus, "wide", set));
  const drive = useRef<Drive>({ amount: plantAmount(focus, true), flow: 1, spread: 1, snap: false });
  useDragToTurn(surface, turn, true);

  useEffect(() => {
    const wide = matchMedia("(min-width: 64rem)");
    const apply = () => {
      const layout: Layout = wide.matches ? "wide" : "tall";
      view.current = plantView(focus, layout, set);
    };
    apply();
    wide.addEventListener("change", apply);
    return () => wide.removeEventListener("change", apply);
  }, [focus, set]);

  useEffect(() => {
    drive.current.amount = plantAmount(focus, focus === "overview" ? roofOpen : true);
  }, [focus, roofOpen]);

  // A new focus starts from its own best angle.
  useEffect(() => {
    turn.current.azimuth = 0;
    turn.current.polar = 0;
  }, [focus, turn]);

  return <PlantScene active={active} onReady={onReady} onFail={onFail} view={view} turn={turn} drive={drive} sway={0.05} />;
}
