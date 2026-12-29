"use client";
import { lazy, Suspense, useState, type RefObject } from "react";
import type { PlantFocus } from "@/three/models/plant";
import type { StageState } from "@/lib/render-mode";
import type { Turn } from "@/three/turn";
import type { ViewSet } from "@/three/views";
import { StillPair } from "../ui/still";

const PlantStage = lazy(() => import("@/three/stages/PlantStage"));

const alt = "Cutaway of a modular data center. A power module stands on the left, a data hall with two rack rows in the middle, and two dry coolers on the right. Blue supply pipes and orange return pipes join the hall to the coolers.";

type Props = { set?: ViewSet; surface: RefObject<HTMLElement | null>; turn: RefObject<Turn>; focus: PlantFocus; roofOpen?: boolean; priority?: boolean; className: string };

/** The plant model behind a section. Shows the matching still until live 3D is drawing. */
export function PlantView({ set = "plant", stage, state, surface, turn, focus, roofOpen = true, priority = false, className }: Props & { stage?: RefObject<HTMLDivElement | null>; state: StageState }) {
  const { mount, active, ready, onReady, onFail } = state;
  // A new still is only needed while there is no live scene.
  const [first] = useState(focus);
  return (
    <div ref={stage} className={className}>
      <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-0" : ""}`}>
        <StillPair key={ready ? first : focus} name={`${set}-${ready ? first : focus}`} priority={priority} alt={alt} className="size-full object-cover" />
      </div>
      {mount && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}>
          <Suspense fallback={null}>
            <PlantStage set={set} surface={surface} turn={turn} focus={focus} roofOpen={roofOpen} active={active} onReady={onReady} onFail={onFail} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
