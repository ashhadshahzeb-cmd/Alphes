import type { Builder, Vec3 } from "../builder";
import type { ModelDef } from "../model.types";

/** Door for a 600 x 1200 x 2200 mm rack. The rear of the rack faces +z. */
const fanAt = Array.from({ length: 5 }, (_, i): Vec3 => [0, 0.34 + i * 0.385, 0.83]);

function hostRack(b: Builder) {
  for (const s of [-1, 1]) {
    b.box("graphite", [0.025, 2.16, 1.16], [s * 0.287, 1.12, 0], 0.004);
    b.box("graphite", [0.05, 2.1, 0.03], [s * 0.26, 1.12, 0.575]);
  }
  b.box("graphite", [0.6, 0.04, 1.18], [0, 2.18, 0], 0.006).box("graphite", [0.6, 0.08, 1.18], [0, 0.06, 0], 0.006);
  for (let i = 0; i < 16; i++) {
    const y = 0.2 + i * 0.122;
    b.box("dark", [0.47, 0.108, 1.0], [0, y, 0.02]);
    b.box("graphite", [0.2, 0.08, 0.012], [-0.1, y, 0.525]).box("galvanized", [0.05, 0.06, 0.014], [0.17, y, 0.525]).box("galvanized", [0.05, 0.06, 0.014], [0.105, y, 0.525]);
    b.box("light", [0.008, 0.008, 0.004], [0.215, y + 0.03, 0.522]);
  }
  for (const s of [-1, 1]) b.box("dark", [0.03, 1.9, 0.03], [s * 0.245, 1.12, 0.6], 0.004);
}
function coil(b: Builder) {
  b.box("dark", [0.5, 1.96, 0.05], [0, 1.12, 0.67]);
  for (let i = 0; i < 64; i++) b.box("fin", [0.004, 1.94, 0.074], [-0.246 + i * 0.0078, 1.12, 0.67]);
  for (const s of [-1, 1]) b.box("galvanized", [0.012, 2.0, 0.09], [s * 0.256, 1.12, 0.67]);
  for (const y of [0.13, 2.11]) b.box("galvanized", [0.52, 0.012, 0.09], [0, y, 0.67]);
  b.pipe("supply", 0.017, [[-0.285, 0.2, 0.67], [-0.285, 2.02, 0.67]], 0.03, 14).pipe("return", 0.017, [[-0.285, 0.2, 0.715], [-0.285, 2.02, 0.715]], 0.03, 14);
  for (let i = 0; i < 15; i++) b.cyl("steel", 0.006, 0.04, [-0.268, 0.24 + i * 0.125, 0.69], "x", 8);
}
function door(b: Builder) {
  for (const s of [-1, 1]) b.box("graphite", [0.045, 2.12, 0.13], [s * 0.277, 1.12, 0.8], 0.008);
  for (const y of [0.085, 2.155]) b.box("graphite", [0.6, 0.05, 0.13], [0, y, 0.8], 0.008);
  b.box("graphite", [0.51, 2.03, 0.014], [0, 1.12, 0.775]);
  for (const [x, y] of fanAt) {
    b.cyl("graphite", 0.176, 0.06, [x, y, 0.815], "z", 40).cyl("dark", 0.165, 0.063, [x, y, 0.817], "z", 40).ring("steel", 0.173, 0.005, [x, y, 0.85], "z", 44);
    for (const r of [0.06, 0.1, 0.14]) b.ring("steel", r, 0.002, [x, y, 0.862], "z", 32);
    for (const a of [0.5, 0.5 + Math.PI / 2]) b.box("steel", [0.34, 0.004, 0.004], [x, y, 0.862], 0, [0, 0, a]);
  }
  b.box("dark", [0.022, 0.2, 0.03], [0.277, 1.15, 0.88], 0.006);
  for (const y of [0.3, 1.12, 1.94]) b.cyl("steel", 0.014, 0.09, [-0.305, y, 0.76], "y", 14);
}
function hoses(b: Builder) {
  b.pipe("supply", 0.021, [[-0.34, 2.62, 0.35], [-0.34, 2.3, 0.35], [-0.4, 1.7, 0.5], [-0.4, 0.35, 0.67], [-0.3, 0.2, 0.67]], 0.22, 14);
  b.pipe("return", 0.021, [[-0.3, 2.02, 0.72], [-0.42, 2.12, 0.66], [-0.42, 2.32, 0.5], [-0.42, 2.62, 0.45]], 0.1, 14);
  b.cyl("steel", 0.03, 0.06, [-0.34, 2.6, 0.35], "y", 6).cyl("steel", 0.03, 0.06, [-0.42, 2.6, 0.45], "y", 6);
  b.cyl("steel", 0.028, 0.05, [-0.31, 0.2, 0.67], "x", 6).cyl("steel", 0.028, 0.05, [-0.31, 2.02, 0.72], "x", 6);
}

export const rearDoorHeatExchanger: ModelDef = {
  id: "rear-door-heat-exchanger",
  azimuth: -0.62,
  polar: 1.32,
  closed: { target: [-0.02, 1.26, 0.1], fit: [2.0, 3.0] },
  exploded: { target: [0.0, 1.16, 0.75], fit: [3.3, 3.5] },
  parts: [
    { id: "rack", anchor: [0.1, 1.9, 0.53], explode: [0, 0, -0.35], build: hostRack },
    { id: "coil", anchor: [0.1, 1.25, 0.71], explode: [0, 0, 0.55], build: coil },
    { id: "door", anchor: [0.1, 0.8, 0.86], explode: [0, 0, 1.35], build: door, fans: { radius: 0.155, axis: "z", at: fanAt, speed: 14 } },
    { id: "hoses", anchor: [-0.4, 1.1, 0.58], explode: [-0.5, 0, 0.1], build: hoses },
  ],
};
