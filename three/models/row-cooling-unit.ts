import type { Builder, Vec3 } from "../builder";
import type { ModelDef } from "../model.types";

/** 300 x 1200 x 2000 mm. Cold air leaves at +z. */
const fanAt = Array.from({ length: 6 }, (_, i): Vec3 => [0, 0.32 + i * 0.29, 0.53]);

function frame(b: Builder) {
  b.box("graphite", [0.3, 0.08, 1.2], [0, 0.07, 0], 0.008).box("graphite", [0.3, 0.05, 1.2], [0, 1.975, 0], 0.008);
  for (const x of [-0.137, 0.137]) for (const z of [-0.58, 0.58]) b.box("graphite", [0.026, 1.86, 0.03], [x, 1.03, z], 0.004);
  b.box("graphite", [0.01, 1.86, 1.14], [-0.146, 1.03, 0]);
  for (const x of [-0.11, 0.11]) for (const z of [-0.5, 0.5]) b.cyl("dark", 0.022, 0.03, [x, 0.015, z], "y", 14);
}
function sidePanel(b: Builder) {
  b.box("graphite", [0.012, 1.86, 1.14], [0.147, 1.03, 0], 0.004);
  for (const z of [-0.28, 0.28]) b.box("graphite", [0.008, 1.62, 0.46], [0.155, 1.03, z], 0.003);
}
function fans(b: Builder) {
  b.box("paint", [0.25, 1.8, 0.02], [0, 1.03, 0.47], 0.004);
  for (const [x, y] of fanAt) {
    b.cyl("graphite", 0.124, 0.075, [x, y, 0.52], "z", 36).cyl("dark", 0.115, 0.078, [x, y, 0.522], "z", 36);
    b.ring("graphite", 0.121, 0.006, [x, y, 0.56], "z", 40);
    for (const r of [0.04, 0.07, 0.1]) b.ring("steel", r, 0.0018, [x, y, 0.572], "z", 32);
    for (const a of [0.4, 0.4 + Math.PI / 2]) b.box("steel", [0.24, 0.003, 0.003], [x, y, 0.572], 0, [0, 0, a]);
  }
}
function coil(b: Builder) {
  const tilt = 0.09;
  b.box("dark", [0.235, 1.7, 0.1], [0, 1.03, 0.08], 0, [tilt, 0, 0]);
  for (let i = 0; i < 74; i++) {
    const y = 0.2 + i * 0.0227;
    b.box("fin", [0.23, 0.006, 0.14], [0, y, 0.08 + (y - 1.03) * tilt], 0, [tilt, 0, 0]);
  }
  for (const s of [-1, 1]) b.box("galvanized", [0.008, 1.72, 0.15], [s * 0.12, 1.03, 0.08], 0, [tilt, 0, 0]);
  for (let i = 0; i < 14; i++) b.ring("steel", 0.026, 0.006, [0.126, 0.28 + i * 0.115, 0.08 + (0.28 + i * 0.115 - 1.03) * tilt], "x", 16);
}
function piping(b: Builder) {
  b.pipe("supply", 0.017, [[0.06, 2.12, -0.2], [0.06, 1.5, -0.2], [0.06, 1.5, -0.32], [0.06, 0.3, -0.32], [0.06, 0.3, -0.05]], 0.06, 14);
  b.pipe("return", 0.017, [[-0.06, 1.8, -0.05], [-0.06, 1.8, -0.26], [-0.06, 2.12, -0.26]], 0.06, 14);
  b.flange(0.017, [0.06, 2.1, -0.2], "y", 6).flange(0.017, [-0.06, 2.1, -0.26], "y", 6);
  b.box("graphite", [0.07, 0.1, 0.07], [0.06, 1.0, -0.32], 0.008).cyl("steel", 0.026, 0.06, [0.06, 0.92, -0.32], "y", 16);
  b.box("galvanized", [0.24, 0.05, 0.34], [0, 0.145, -0.1], 0.006);
}
function controls(b: Builder) {
  b.box("paint", [0.2, 0.5, 0.1], [0, 1.2, -0.48], 0.008).box("graphite", [0.17, 0.46, 0.01], [0, 1.2, -0.535]);
  b.box("dark", [0.12, 0.08, 0.012], [0, 1.34, -0.541]).box("screen", [0.1, 0.062, 0.006], [0, 1.34, -0.548]);
  for (let i = 0; i < 5; i++) b.box("galvanized", [0.022, 0.06, 0.02], [-0.06 + i * 0.03, 1.12, -0.545]);
}

export const rowCoolingUnit: ModelDef = {
  id: "row-cooling-unit",
  azimuth: 0.72,
  polar: 1.32,
  closed: { target: [0, 1.04, 0], fit: [1.6, 2.4] },
  exploded: { target: [0.1, 1.04, 0.05], fit: [3.3, 2.6] },
  parts: [
    { id: "frame", anchor: [-0.05, 1.98, 0.3], explode: [0, 0, 0], build: frame },
    { id: "side-panel", anchor: [0.15, 1, 0], explode: [0, 0, 0], build: sidePanel, motion: "fade" },
    { id: "fans", anchor: [0.02, 1.48, 0.57], explode: [0, 0, 0.8], build: fans, fans: { radius: 0.108, axis: "z", at: fanAt, speed: 14 } },
    { id: "coil", anchor: [0.12, 1.0, 0.1], explode: [0.72, 0, 0.25], build: coil },
    { id: "piping", anchor: [0.06, 0.96, -0.29], explode: [0.42, 0, -0.55], build: piping },
    { id: "controls", anchor: [0.1, 1.3, -0.48], explode: [0.05, 0, -1.0], build: controls },
  ],
};
