"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { motion } from "@/lib/motion";
import type { Vec3 } from "./builder";
import type { Drive, LiveAmounts } from "./Model";
import type { PartDef } from "./model.types";
import type { Turn } from "./turn";

export type View = {
  target: Vec3;
  /** Width and height, in meters, that must stay visible. */
  fit: readonly [number, number];
  azimuth: number;
  polar: number;
  /** Share of the canvas the model may use, and where its center sits, from -0.5 to 0.5. */
  area: readonly [number, number];
  shift: readonly [number, number];
};

/** Eases the camera to the current view, plus whatever the user has dragged. */
export function CameraRig({ view, turn, sway = 0, snap = false }: { view: RefObject<View>; turn: RefObject<Turn>; sway?: number; snap?: boolean }) {
  const camera = useThree((s) => s.camera);
  const now = useRef<{ target: Vector3; azimuth: number; polar: number; distance: number; x: number; y: number } | null>(null);
  const time = useRef(0);

  useFrame(({ size }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const v = view.current;
    const dt = Math.min(delta, 0.1);
    if (!motion.paused) time.current += dt;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2)) * 2;
    const aspect = size.width / size.height;
    const goal = {
      azimuth: v.azimuth + turn.current.azimuth + Math.sin(time.current * 0.22) * sway,
      polar: MathUtils.clamp(v.polar + turn.current.polar, 0.55, 1.5),
      distance: Math.max(v.fit[1] / (half * v.area[1]), v.fit[0] / (half * aspect * v.area[0])),
    };
    if (!now.current || snap) {
      now.current = { target: new Vector3(...v.target), ...goal, x: v.shift[0], y: v.shift[1] };
    }
    const n = now.current;
    const ease = (a: number, b: number, rate: number) => (snap ? b : MathUtils.damp(a, b, rate, dt));
    const pull = turn.current.dragging ? 14 : 3.2;
    n.target.set(ease(n.target.x, v.target[0], 3.2), ease(n.target.y, v.target[1], 3.2), ease(n.target.z, v.target[2], 3.2));
    n.azimuth = ease(n.azimuth, goal.azimuth, pull);
    n.polar = ease(n.polar, goal.polar, pull);
    n.distance = ease(n.distance, goal.distance, 3.2);
    n.x = ease(n.x, v.shift[0], 3.2);
    n.y = ease(n.y, v.shift[1], 3.2);

    camera.position.set(
      n.target.x + n.distance * Math.sin(n.polar) * Math.sin(n.azimuth),
      n.target.y + n.distance * Math.cos(n.polar),
      n.target.z + n.distance * Math.sin(n.polar) * Math.cos(n.azimuth),
    );
    camera.lookAt(n.target);
    camera.near = Math.max(0.1, n.distance * 0.05);
    camera.far = n.distance * 6;
    camera.setViewOffset(size.width, size.height, -n.x * size.width, -n.y * size.height, size.width, size.height);
    camera.updateMatrixWorld();
  }, -1);
  return null;
}

export type ScreenPoints = Map<string, { x: number; y: number }>;

/** Projects each part's anchor to pixels, after the camera has moved. */
export function AnchorTracker({ parts, drive, live, onPoints }: {
  parts: readonly PartDef[];
  drive: RefObject<Drive>;
  live: RefObject<LiveAmounts>;
  onPoints: (points: ScreenPoints, width: number, height: number) => void;
}) {
  const points = useRef<ScreenPoints>(new Map());
  const v = useRef(new Vector3());
  useFrame(({ camera, size }) => {
    for (const part of parts) {
      const k = live.current.get(part.id) ?? 0;
      v.current
        .set(part.anchor[0] + part.explode[0] * k * drive.current.spread, part.anchor[1] + part.explode[1] * k, part.anchor[2] + part.explode[2] * k)
        .project(camera);
      points.current.set(part.id, { x: (v.current.x * 0.5 + 0.5) * size.width, y: (-v.current.y * 0.5 + 0.5) * size.height });
    }
    onPoints(points.current, size.width, size.height);
  });
  return null;
}
