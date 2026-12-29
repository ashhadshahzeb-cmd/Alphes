import type { Builder, Vec3 } from "../builder";
import type { ModelDef } from "../model.types";

/** 12000 x 6400 x 3400 mm in two joined sections. The near wall faces +z. */
const L = 12, D = 6.4, H = 3.2;
const ROWS = [-1.45, 1.45] as const;
const rackX = Array.from({ length: 10 }, (_, i) => -5.0 + i * 0.8);
const cduX = [3.45, 4.7] as const;

function structure(b: Builder) {
  b.box("graphite", [L, 0.22, D], [0, 0.13, 0], 0.02);
  b.box("concrete", [L - 0.2, 0.03, D - 0.2], [0, 0.25, 0]);
  for (let i = 1; i < 20; i++) b.box("graphite", [0.008, 0.004, D - 0.24], [-6 + i * 0.6, 0.267, 0]);
  for (let i = 1; i < 11; i++) b.box("graphite", [L - 0.24, 0.004, 0.008], [0, 0.267, -3.2 + i * 0.6]);
  for (const x of [-5.92, -0.06, 0.06, 5.92]) for (const z of [-3.12, 3.12]) b.box("paint", [0.13, H - 0.2, 0.13], [x, 0.24 + (H - 0.2) / 2, z], 0.012);
  // Far wall and end walls stay. The near wall retracts with the roof.
  b.box("paint", [L - 0.2, 2.96, 0.07], [0, 1.72, -3.14], 0.01);
  for (let i = 0; i < 52; i++) b.box("paint", [0.05, 2.9, 0.03], [-5.8 + i * 0.2275, 1.72, -3.19]);
  b.box("paint", [0.07, 2.96, D - 0.26], [-5.95, 1.72, 0], 0.01);
  for (let i = 0; i < 27; i++) b.box("paint", [0.03, 2.9, 0.05], [-6.0, 1.72, -2.95 + i * 0.227]);
  // Entry side: wall with an opening and a door
  b.box("paint", [0.07, 2.96, 2.4], [5.95, 1.72, -1.9], 0.01).box("paint", [0.07, 2.96, 2.4], [5.95, 1.72, 1.9], 0.01).box("paint", [0.07, 0.62, 1.4], [5.95, 2.89, 0], 0.01);
  b.box("graphite", [0.05, 2.26, 1.3], [5.96, 1.4, 0], 0.01).box("dark", [0.03, 0.7, 0.22], [5.985, 1.75, 0.35], 0.006).box("steel", [0.05, 0.03, 0.18], [6.0, 1.25, 0.46], 0.005);
  for (let i = 0; i < 3; i++) b.box("galvanized", [0.3, 0.05, 1.5], [6.2 + i * 0.28, 0.2 - i * 0.07, 0], 0.005);
}

function nearWall(b: Builder) {
  for (let i = 0; i < 8; i++) {
    const x = -5.12 + i * 1.463;
    b.box("paint", [1.44, 2.96, 0.06], [x, 1.72, 3.15], 0.01);
    for (let r = 0; r < 6; r++) b.box("paint", [0.05, 2.9, 0.03], [x - 0.6 + r * 0.24, 1.72, 3.19]);
  }
}

function roof(b: Builder) {
  b.box("paint", [L + 0.1, 0.16, D + 0.1], [0, 3.28, 0], 0.03);
  b.box("graphite", [L - 0.3, 0.05, D - 0.3], [0, 3.18, 0]);
  for (let i = 0; i < 20; i++) b.box("paint", [0.05, 0.045, D - 0.1], [-5.7 + i * 0.6, 3.38, 0]);
  b.box("graphite", [0.04, 0.06, D + 0.12], [0, 3.35, 0]);
  for (const x of [-3, 3]) for (const z of [-1.5, 1.5]) {
    b.box("graphite", [1.1, 0.26, 0.9], [x, 3.52, z], 0.02).louvre("graphite", 0.96, 0.18, [x, 3.52, z + 0.455], 5);
  }
  for (const x of [-5.8, -0.2, 0.2, 5.8]) for (const z of [-3, 3]) b.ring("steel", 0.07, 0.016, [x, 3.44, z], "z", 20);
  for (const z of ROWS) for (const x of [-3.6, 0, 3.6]) b.box("light", [2.2, 0.025, 0.09], [x, 3.145, z + Math.sign(z) * 1.05]);
}

/** One 800 x 1200 x 2300 mm rack. The front faces +z. */
export function rack(b: Builder) {
  b.box("graphite", [0.03, 2.3, 1.16], [-0.375, 1.15, 0]).box("graphite", [0.03, 2.3, 1.16], [0.375, 1.15, 0]);
  b.box("graphite", [0.78, 0.04, 1.16], [0, 2.28, 0]).box("graphite", [0.78, 0.09, 1.16], [0, 0.045, 0]);
  b.box("graphite", [0.05, 2.2, 0.03], [-0.34, 1.16, 0.575]).box("graphite", [0.05, 2.2, 0.03], [0.34, 1.16, 0.575]);
  for (let i = 0; i < 17; i++) {
    const y = 0.17 + i * 0.123;
    const compute = i !== 8 && i !== 9;
    b.box("dark", [0.62, 0.11, 1.0], [0, y, 0.03 + (compute ? 0 : 0.015)]);
    if (compute) {
      b.box("graphite", [0.4, 0.07, 0.012], [0.05, y, 0.535]);
      for (const x of [-0.27, 0.285]) b.box("steel", [0.016, 0.075, 0.035], [x, y, 0.548]);
      b.box("light", [0.03, 0.014, 0.006], [-0.2, y + 0.015, 0.545]);
    } else {
      for (let p = 0; p < 8; p++) b.box("galvanized", [0.045, 0.03, 0.01], [-0.245 + p * 0.07, y, 0.548]);
    }
  }
}

/** Simplified cooling unit for the hall. The full model lives in coolant-distribution-unit.ts. */
function hallCoolingUnit(b: Builder) {
  b.box("paint", [1.0, 2.1, 1.2], [0, 1.13, 0], 0.014).box("graphite", [1.02, 0.1, 1.22], [0, 0.05, 0]);
  for (const s of [-1, 1]) {
    b.box("graphite", [0.47, 1.94, 0.02], [s * 0.245, 1.15, 0.605], 0.005).louvre("graphite", 0.36, 0.4, [s * 0.245, 0.45, 0.612], 10);
    b.box("steel", [0.014, 0.24, 0.022], [s * 0.05, 1.2, 0.625], 0.004);
  }
  b.box("dark", [0.28, 0.2, 0.01], [-0.245, 1.78, 0.618]).box("screen", [0.24, 0.16, 0.006], [-0.245, 1.78, 0.624]);
  b.flange(0.055, [-0.2, 2.24, 0.15]).flange(0.055, [0.2, 2.24, -0.15]);
}

function pipework(b: Builder) {
  for (const row of ROWS) {
    const s = Math.sign(row);
    const cold = row + s * 0.15, hot = row - s * 0.15;
    const y = 2.86;
    b.pipe("supply", 0.06, [[cduX[0] - 0.2, 2.5, cold], [cduX[0] - 0.2, y, cold], [-5.35, y, cold]]);
    b.pipe("return", 0.06, [[-5.35, y + 0.16, hot], [cduX[0] + 0.2, y + 0.16, hot], [cduX[0] + 0.2, 2.5, hot]]);
    b.pipe("supply", 0.06, [[cduX[1] - 0.2, 2.5, cold], [cduX[1] - 0.2, y, cold], [cduX[0] - 0.2, y, cold]]);
    b.pipe("return", 0.06, [[cduX[0] + 0.2, y + 0.16, hot], [cduX[1] + 0.2, y + 0.16, hot], [cduX[1] + 0.2, 2.5, hot]]);
    for (const x of rackX) {
      b.pipe("supply", 0.02, [[x - 0.12, y, cold], [x - 0.12, 2.54, cold]], 0.05, 10);
      b.pipe("return", 0.02, [[x + 0.12, 2.54, hot], [x + 0.12, y + 0.16, hot]], 0.05, 10);
      b.cyl("graphite", 0.032, 0.06, [x - 0.12, 2.68, cold], "y", 14).cyl("graphite", 0.032, 0.06, [x + 0.12, 2.68, hot], "y", 14);
    }
    for (let i = 0; i < 6; i++) {
      const x = -4.6 + i * 1.6;
      b.box("galvanized", [0.05, 0.03, 0.62], [x, y - 0.08, row], 0).box("galvanized", [0.03, 0.34, 0.03], [x, y + 0.1, row + 0.3]).box("galvanized", [0.03, 0.34, 0.03], [x, y + 0.1, row - 0.3]);
    }
    // Cable ladder
    const tray = row - s * 0.48;
    b.box("galvanized", [8.2, 0.06, 0.015], [-1.4, 2.72, tray - 0.13]).box("galvanized", [8.2, 0.06, 0.015], [-1.4, 2.72, tray + 0.13]);
    for (let i = 0; i < 28; i++) b.box("galvanized", [0.025, 0.012, 0.26], [-5.4 + i * 0.296, 2.7, tray]);
    b.box("dark", [8.1, 0.035, 0.18], [-1.4, 2.725, tray], 0.01);
  }
}

export const hallParts = {
  structure: { id: "structure", anchor: [-3, 0.16, 3.2] as Vec3, explode: [0, 0, 0] as Vec3, build: structure },
  nearWall: { id: "near-wall", anchor: [0, 1.7, 3.2] as Vec3, explode: [0, 0, 0] as Vec3, build: nearWall, motion: "retract" as const },
  roof: { id: "roof", anchor: [-3.4, 3.36, 2.2] as Vec3, explode: [0, 2.5, 0] as Vec3, build: roof },
  racks: {
    id: "racks", anchor: [-2.6, 1.5, 2.05] as Vec3, explode: [0, 0, 0] as Vec3, build: () => {},
    instances: [{ build: rack, at: ROWS.flatMap((z) => rackX.map((x): Vec3 => [x, 0.27, z])), turn: ROWS.flatMap((z) => rackX.map(() => (z < 0 ? Math.PI : 0))) }],
  },
  cooling: {
    id: "cooling", anchor: [3.45, 1.6, 2.08] as Vec3, explode: [0, 0, 0] as Vec3, build: () => {},
    instances: [{ build: hallCoolingUnit, at: ROWS.flatMap((z) => cduX.map((x): Vec3 => [x, 0.27, z])), turn: ROWS.flatMap((z) => cduX.map(() => (z < 0 ? Math.PI : 0))) }],
  },
  pipework: { id: "pipework", anchor: [-1, 2.86, 1.6] as Vec3, explode: [0, 0, 0] as Vec3, build: pipework },
};

export const modularDataHall: ModelDef = {
  id: "modular-data-hall",
  azimuth: 0.5,
  polar: 1.05,
  closed: { target: [0, 1.5, 0], fit: [14.2, 7.6] },
  exploded: { target: [0, 2.7, 0], fit: [15, 11.2] },
  parts: [
    hallParts.structure,
    hallParts.nearWall,
    { ...hallParts.roof, explode: [0, 3.9, 0] },
    hallParts.racks,
    { ...hallParts.cooling, explode: [0.9, 0, 0.9] },
    { ...hallParts.pipework, explode: [0, 1.15, 0] },
  ],
};
