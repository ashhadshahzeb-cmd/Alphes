import type { Builder, Vec3 } from "../builder";
import type { ModelDef } from "../model.types";

/** 5600 x 2400 x 2500 mm. */
const L = 5.6;
const fanAt: Vec3[] = [];
for (let i = 0; i < 4; i++) for (const z of [-0.6, 0.6]) fanAt.push([-2.1 + i * 1.4, 2.42, z]);

function fanDeck(b: Builder) {
  // Deck strips leave square bays, each closed by a ring
  for (const z of [-1.17, 0, 1.17]) b.box("paint", [L, 0.09, z === 0 ? 0.12 : 0.08], [0, 2.3, z], 0.01);
  for (let i = 0; i <= 4; i++) b.box("paint", [i % 4 ? 0.14 : 0.09, 0.09, 2.36], [-2.8 + i * 1.4, 2.3, 0], 0.01);
  b.box("dark", [L - 0.1, 0.02, 2.3], [0, 2.22, 0]);
  for (const [x, , z] of fanAt) {
    b.cyl("graphite", 0.565, 0.2, [x, 2.36, z], "y", 40).cyl("dark", 0.535, 0.206, [x, 2.362, z], "y", 40);
    b.ring("graphite", 0.555, 0.022, [x, 2.47, z], "y", 48);
    for (const r of [0.18, 0.3, 0.42]) b.ring("galvanized", r, 0.005, [x, 2.5, z], "y", 40);
    for (const a of [0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4]) b.box("galvanized", [1.1, 0.008, 0.012], [x, 2.5, z], 0, [0, a, 0]);
  }
}

function coils(b: Builder) {
  const tilt = 0.42;
  for (const s of [-1, 1]) {
    const c: Vec3 = [0, 1.42, s * 0.62];
    const rot: Vec3 = [s * tilt, 0, 0];
    b.box("dark", [L - 0.3, 1.66, 0.07], c, 0, rot);
    const out: Vec3 = [0, Math.sin(-s * s * tilt) * 0.045, Math.cos(tilt) * 0.045 * s];
    for (const side of [1, -1]) {
      for (let i = 0; i < 88; i++) b.box("fin", [0.02, 1.64, 0.05], [-2.6 + i * 0.0598, c[1] + out[1] * side, c[2] + out[2] * side], 0, rot);
    }
    for (const e of [-1, 1]) b.box("paint", [0.05, 1.72, 0.17], [e * (L / 2 - 0.13), c[1], c[2]], 0.006, rot);
    for (const t of [-0.84, 0.84]) b.box("paint", [L - 0.2, 0.06, 0.17], [0, c[1] + Math.cos(tilt) * t, c[2] + Math.sin(tilt) * t * s], 0.006, rot);
  }
}

function headers(b: Builder) {
  const x = L / 2 + 0.06;
  for (const s of [-1, 1]) {
    b.pipe("return", 0.055, [[x, 0.42, s * 0.42], [x, 2.05, s * 1.02]], 0.1);
    b.pipe("supply", 0.055, [[x + 0.16, 2.05, s * 1.02], [x + 0.16, 0.42, s * 0.42]], 0.1);
    for (let i = 0; i < 9; i++) {
      const t = 0.12 + i * 0.095;
      const y = 0.42 + 1.63 * t, z = s * (0.42 + 0.6 * t);
      b.cyl("galvanized", 0.013, 0.22, [x - 0.08, y, z], "x", 8);
      b.cyl("galvanized", 0.013, 0.36, [x - 0.02, y + 0.04, z], "x", 8);
    }
  }
  b.pipe("return", 0.075, [[x + 0.5, 0.3, 0.42], [x, 0.3, 0.42], [x, 0.3, -0.42]], 0.12);
  b.pipe("supply", 0.075, [[x + 0.16, 0.42, 0.42], [x + 0.16, 0.42, -0.42], [x + 0.5, 0.42, -0.42]], 0.12);
  b.flange(0.075, [x + 0.5, 0.3, 0.42], "x").flange(0.075, [x + 0.5, 0.42, -0.42], "x");
}

function controls(b: Builder) {
  b.box("paint", [0.05, 0.9, 0.62], [-L / 2 - 0.14, 1.3, 0], 0.01).box("paint", [0.2, 0.9, 0.62], [-L / 2 - 0.12, 1.3, 0], 0.012);
  b.box("graphite", [0.01, 0.82, 0.54], [-L / 2 - 0.225, 1.3, 0], 0.004);
  b.box("dark", [0.014, 0.12, 0.18], [-L / 2 - 0.232, 1.52, 0.08]).box("steel", [0.02, 0.12, 0.02], [-L / 2 - 0.236, 1.3, -0.2]);
  b.cyl("dark", 0.018, 0.55, [-L / 2 - 0.1, 0.6, 0.15], "y", 10).cyl("dark", 0.018, 0.55, [-L / 2 - 0.1, 0.6, 0.05], "y", 10);
}

function frame(b: Builder) {
  for (const x of [-2.72, -0.9, 0.9, 2.72]) for (const z of [-1.12, 1.12]) {
    b.box("galvanized", [0.08, 2.2, 0.08], [x, 1.15, z], 0.006).box("galvanized", [0.2, 0.02, 0.2], [x, 0.04, z]);
  }
  for (const z of [-1.12, 1.12]) b.box("galvanized", [L, 0.12, 0.07], [0, 0.22, z], 0.006);
  for (const x of [-2.72, -0.9, 0.9, 2.72]) b.box("galvanized", [0.07, 0.12, 2.2], [x, 0.22, 0], 0.006);
  b.box("galvanized", [L - 0.2, 0.06, 0.5], [0, 0.58, 0], 0.006);
  for (const e of [-1, 1]) b.plate("paint", [[-1.05, 2.22], [1.05, 2.22], [0.3, 0.6], [-0.3, 0.6]], 0.02, [e * (L / 2 - 0.1), 0, 0], [0, Math.PI / 2, 0]);
}

export const dryCooler: ModelDef = {
  id: "dry-cooler",
  azimuth: 0.62,
  polar: 1.16,
  closed: { target: [0, 1.15, 0], fit: [6.5, 3.8] },
  exploded: { target: [0.1, 1.95, 0], fit: [8.6, 6.3] },
  parts: [
    { id: "frame", anchor: [-0.9, 0.22, 1.15], explode: [0, 0, 0], build: frame },
    { id: "coils", anchor: [0.9, 1.5, 0.75], explode: [0, 0.95, 0], build: coils },
    { id: "fan-deck", anchor: [-0.7, 2.5, 0.6], explode: [0, 2.1, 0], build: fanDeck, fans: { radius: 0.5, axis: "y", at: fanAt.map(([x, y, z]): Vec3 => [x, y + 0.055, z]), speed: 7 } },
    { id: "headers", anchor: [2.9, 1.2, 0.72], explode: [1.05, 0, 0], build: headers },
    { id: "controls", anchor: [-3.03, 1.4, 0.2], explode: [-0.9, 0, 0], build: controls },
  ],
};
