"use client";
import { useRef, type RefObject } from "react";
import { AnchorTracker, CameraRig, type ScreenPoints, type View } from "./rig";
import type { Turn } from "./turn";
import { Model, type Drive, type LiveAmounts } from "./Model";
import type { ModelDef } from "./model.types";
import { plant } from "./models/plant";
import { Studio } from "./Studio";
import { StageCanvas } from "./StageCanvas";

export type SceneCommon = {
  active: boolean;
  onReady: () => void;
  onFail: () => void;
  view: RefObject<View>;
  turn: RefObject<Turn>;
  drive: RefObject<Drive>;
  sway?: number;
  snap?: boolean;
};

const plantCenter = [0.9, 0, 0] as const;

export function PlantScene({ active, onReady, onFail, view, turn, drive, sway = 0, snap }: SceneCommon) {
  return (
    <StageCanvas active={active} onReady={onReady} onFail={onFail} maxDpr={1.75}>
      <CameraRig view={view} turn={turn} sway={sway} snap={snap} />
      <Studio radius={13} center={plantCenter} tone="dark" />
      {/* Work lights inside the hall and the power module. The roofs would leave both in the dark. */}
      <pointLight position={[-3, 2.9, 4.6]} intensity={26} distance={11} decay={1.6} />
      <pointLight position={[3, 2.9, 4.6]} intensity={22} distance={10} decay={1.6} />
      <pointLight position={[-1.5, 3, 0]} intensity={12} distance={9} decay={1.6} />
      <pointLight position={[-12.2, 3.2, 0]} intensity={16} distance={9} decay={1.6} />
      {plant.map((unit) => (
        <group key={unit.at[0]} position={[...unit.at]} rotation-y={unit.turn}>
          <PlacedModel parts={unit.parts} drive={drive} />
        </group>
      ))}
    </StageCanvas>
  );
}

function PlacedModel({ parts, drive }: { parts: ModelDef["parts"]; drive: RefObject<Drive> }) {
  const live = useRef<LiveAmounts>(new Map());
  return <Model parts={parts} drive={drive} live={live} pulses={0.4} />;
}

const origin = [0, 0, 0] as const;

export function ProductScene({ model, onPoints, active, onReady, onFail, view, turn, drive, sway = 0, snap }: SceneCommon & {
  model: ModelDef;
  onPoints?: (points: ScreenPoints, width: number, height: number) => void;
}) {
  const live = useRef<LiveAmounts>(new Map());
  const radius = Math.max(...model.exploded.fit) * 0.55;
  return (
    <StageCanvas active={active} onReady={onReady} onFail={onFail}>
      <CameraRig view={view} turn={turn} sway={sway} snap={snap} />
      <Studio radius={radius} center={origin} tone="light" />
      <Model parts={model.parts} drive={drive} live={live} />
      {onPoints && <AnchorTracker parts={model.parts} drive={drive} live={live} onPoints={onPoints} />}
    </StageCanvas>
  );
}
