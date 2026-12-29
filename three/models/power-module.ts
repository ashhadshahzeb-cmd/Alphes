import type { Builder } from "../builder";
import type { ModelDef } from "../model.types";

/** 9000 x 3200 x 3400 mm. Service side faces +z. */
const L = 9, D = 3.2;

function base(b: Builder) {
  b.box("graphite", [L, 0.22, D], [0, 0.15, 0], 0.02);
  b.box("galvanized", [L - 0.2, 0.02, D - 0.2], [0, 0.27, 0]);
  for (let i = 0; i < 6; i++) b.box("dark", [0.3, 0.1, 0.02], [-3.75 + i * 1.5, 0.15, D / 2 + 0.005]);
  for (const x of [-L / 2 + 0.07, L / 2 - 0.07]) for (const z of [-D / 2 + 0.07, D / 2 - 0.07]) b.box("paint", [0.14, 3.0, 0.14], [x, 1.74, z], 0.012);
}

function enclosure(b: Builder) {
  b.box("paint", [L + 0.08, 0.14, D + 0.08], [0, 3.31, 0], 0.03);
  for (let i = 0; i < 12; i++) b.box("paint", [0.05, 0.04, D - 0.1], [-4.1 + i * 0.745, 3.4, 0]);
  for (const x of [-2.6, 1.8]) {
    b.box("graphite", [1.5, 0.34, 1.3], [x, 3.58, 0], 0.02);
    b.louvre("graphite", 1.36, 0.24, [x, 3.58, 0.655], 6);
  }
  for (const x of [-L / 2 + 0.2, L / 2 - 0.2]) for (const z of [-D / 2 + 0.2, D / 2 - 0.2]) b.ring("steel", 0.06, 0.014, [x, 3.45, z], "z", 20);
}

function walls(b: Builder) {
  b.box("paint", [L - 0.2, 2.94, 0.06], [0, 1.76, -D / 2 + 0.04], 0.01);
  for (let i = 0; i < 40; i++) b.box("paint", [0.06, 2.86, 0.03], [-4.3 + i * 0.2205, 1.76, -D / 2 - 0.002]);
  for (const s of [-1, 1]) {
    b.box("paint", [0.06, 2.94, D - 0.26], [s * (L / 2 - 0.04), 1.76, 0], 0.01);
    for (let i = 0; i < 13; i++) b.box("paint", [0.03, 2.86, 0.06], [s * (L / 2 + 0.002), 1.76, -1.32 + i * 0.22]);
  }
}

function serviceDoors(b: Builder) {
  for (let i = 0; i < 6; i++) {
    const x = -3.65 + i * 1.46;
    b.box("paint", [1.42, 2.94, 0.05], [x, 1.76, D / 2 - 0.03], 0.01);
    b.louvre("paint", 1.16, 0.62, [x, 0.86, D / 2], 10).louvre("paint", 1.16, 0.4, [x, 2.86, D / 2], 7);
    b.box("dark", [0.03, 0.24, 0.03], [x + 0.6, 1.7, D / 2 + 0.01], 0.006);
  }
}

function cabinet(b: Builder, x: number, w: number, z: number, d: number, h = 2.3) {
  b.box("graphite", [w - 0.02, h, d], [x, 0.28 + h / 2, z], 0.012);
  b.box("paint", [w - 0.07, h - 0.12, 0.02], [x, 0.28 + h / 2, z + d / 2 + 0.005], 0.005);
  b.box("dark", [0.02, 0.18, 0.02], [x + w / 2 - 0.09, 0.28 + h * 0.52, z + d / 2 + 0.022]);
}

function switchgear(b: Builder) {
  for (let i = 0; i < 4; i++) {
    const x = -3.95 + i * 0.7;
    cabinet(b, x, 0.7, -0.75, 1.1);
    for (let r = 0; r < 4; r++) {
      b.box("graphite", [0.5, 0.36, 0.015], [x, 0.72 + r * 0.45, -0.18], 0.004);
      b.box("dark", [0.12, 0.16, 0.03], [x - 0.12, 0.72 + r * 0.45, -0.165], 0.004).box("steel", [0.03, 0.08, 0.03], [x - 0.12, 0.74 + r * 0.45, -0.145]);
      b.box("light", [0.018, 0.018, 0.01], [x + 0.16, 0.8 + r * 0.45, -0.17]);
    }
  }
  b.box("galvanized", [2.8, 0.1, 0.4], [-2.9, 2.72, -0.75], 0.01);
}

function ups(b: Builder) {
  for (let i = 0; i < 3; i++) {
    const x = -0.62 + i * 0.9;
    cabinet(b, x, 0.9, -0.75, 1.1);
    b.louvre("graphite", 0.7, 0.72, [x, 0.84, -0.175], 14).louvre("graphite", 0.7, 0.26, [x, 2.3, -0.175], 5);
    b.box("dark", [0.3, 0.2, 0.012], [x, 1.72, -0.17]).box("screen", [0.26, 0.16, 0.006], [x, 1.72, -0.162]);
  }
}

function batteries(b: Builder) {
  for (let i = 0; i < 2; i++) {
    const x = 2.1 + i * 0.75;
    b.box("graphite", [0.73, 2.3, 0.04], [x, 1.43, -1.28]).box("graphite", [0.73, 0.04, 1.1], [x, 2.56, -0.75]).box("graphite", [0.73, 0.04, 1.1], [x, 0.3, -0.75]);
    for (const s of [-1, 1]) b.box("graphite", [0.03, 2.3, 1.1], [x + s * 0.35, 1.43, -0.75]);
    for (let r = 0; r < 8; r++) {
      b.box("dark", [0.63, 0.22, 0.95], [x, 0.5 + r * 0.27, -0.72], 0.008).box("steel", [0.2, 0.02, 0.02], [x, 0.5 + r * 0.27, -0.235], 0.004);
      b.box("light", [0.014, 0.014, 0.01], [x + 0.24, 0.55 + r * 0.27, -0.243]);
    }
  }
}

function transformer(b: Builder) {
  const x = 3.86, z = -0.6;
  b.box("graphite", [1.0, 0.1, 1.5], [x, 0.36, z], 0.01).box("graphite", [0.3, 0.2, 1.5], [x, 0.56, z], 0.01).box("graphite", [0.3, 0.2, 1.5], [x, 1.94, z], 0.01);
  for (let i = 0; i < 3; i++) {
    const cz = z - 0.5 + i * 0.5;
    b.cyl("graphite", 0.1, 1.3, [x, 1.25, cz]).cyl("galvanized", 0.225, 1.1, [x, 1.25, cz], "y", 32);
    for (let r = 0; r < 9; r++) b.ring("dark", 0.228, 0.012, [x, 0.78 + r * 0.118, cz], "y", 32);
    b.cyl("steel", 0.02, 0.4, [x, 2.2, cz], "y", 12).box("steel", [0.06, 0.02, 0.06], [x, 2.4, cz]);
  }
  b.box("steel", [0.05, 0.03, 1.3], [x, 2.42, z], 0.005);
}

export const powerModule: ModelDef = {
  id: "power-module",
  azimuth: 0.5,
  polar: 1.16,
  closed: { target: [0, 1.7, 0], fit: [10.4, 5.4] },
  exploded: { target: [0.1, 2.35, 0.4], fit: [11.6, 7.4] },
  parts: [
    { id: "base", anchor: [0, 0.2, 1.6], explode: [0, 0, 0], build: base },
    { id: "walls", anchor: [4.5, 1.8, 0], explode: [0, 0, 0], build: walls, motion: "retract" },
    { id: "service-doors", anchor: [0, 1.7, 1.6], explode: [0, 0, 0], build: serviceDoors, motion: "retract" },
    { id: "enclosure", anchor: [1.2, 3.4, 1.4], explode: [0, 2.0, 0], build: enclosure },
    { id: "switchgear", anchor: [-3.2, 1.7, -0.16], explode: [-0.05, 0, 0.5], build: switchgear },
    { id: "ups", anchor: [0.28, 1.72, -0.16], explode: [-0.1, 0, 0.5], build: ups },
    { id: "batteries", anchor: [2.45, 1.6, -0.22], explode: [0.15, 0, 0.5], build: batteries },
    { id: "transformer", anchor: [3.86, 1.5, 0.6], explode: [0, 0, 1.1], build: transformer },
  ],
};
