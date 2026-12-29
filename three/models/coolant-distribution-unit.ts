import type { Builder } from "../builder";
import type { ModelDef } from "../model.types";

/** 1000 x 1200 x 2200 mm. The front faces +z. */
const W = 0.5, D = 0.6, H = 2.2;

function frame(b: Builder) {
  b.box("graphite", [1, 0.1, 1.2], [0, 0.1, 0], 0.01);
  for (const x of [-W + 0.03, W - 0.03]) for (const z of [-D + 0.03, D - 0.03]) {
    b.box("graphite", [0.05, H - 0.15, 0.05], [x, 1.125, z], 0.008);
    b.cyl("dark", 0.035, 0.05, [x, 0.025, z], "y", 16);
  }
  for (const z of [-D + 0.03, D - 0.03]) for (const y of [2.175, 1.36]) b.box("graphite", [0.92, 0.045, 0.045], [0, y, z], 0.006);
  for (const x of [-W + 0.03, W - 0.03]) for (const y of [2.175, 1.36]) b.box("graphite", [0.045, 0.045, 1.12], [x, y, 0], 0.006);
  // Expansion tank and its bracket
  b.cyl("paint", 0.115, 0.36, [-0.27, 1.62, -0.3]).dome("paint", 0.115, 0.05, [-0.27, 1.8, -0.3]).dome("paint", 0.115, 0.05, [-0.27, 1.44, -0.3], true);
  b.box("galvanized", [0.26, 0.02, 0.03], [-0.27, 1.55, -0.42]).box("galvanized", [0.26, 0.02, 0.03], [-0.27, 1.7, -0.42]);
  // Rack loop pipework that stays in the frame
  b.pipe("supply", 0.042, [[0.06, 0.62, -0.02], [0.06, 1.46, -0.02], [0.3, 1.46, -0.02], [0.3, 1.92, -0.02]]);
  b.pipe("return", 0.042, [[-0.3, 1.92, 0.12], [-0.3, 0.34, 0.12], [0.02, 0.34, 0.12]]);
  b.pipe("return", 0.03, [[-0.27, 1.38, -0.3], [-0.27, 1.38, 0.02], [-0.3, 1.38, 0.12]], 0.05);
}

function heatExchanger(b: Builder) {
  const y = 0.78, z = -0.3;
  b.box("graphite", [0.045, 1.14, 0.42], [-0.26, y, z], 0.012).box("graphite", [0.045, 1.14, 0.42], [0.26, y, z], 0.012);
  for (let i = 0; i < 34; i++) b.box(i % 2 ? "steel" : "galvanized", [0.007, i % 2 ? 1.02 : 0.99, 0.36], [-0.222 + i * 0.01345, y, z]);
  for (const dz of [-0.175, 0.175]) for (const dy of [-0.46, -0.16, 0.16, 0.46]) {
    b.cyl("steel", 0.011, 0.66, [0, y + dy, z + dz * 1.12], "x", 10);
    for (const x of [-0.3, 0.3]) b.cyl("galvanized", 0.021, 0.024, [x, y + dy, z + dz * 1.12], "x", 6);
  }
  b.box("steel", [0.66, 0.04, 0.05], [0, y + 0.59, z], 0.006).box("steel", [0.66, 0.04, 0.05], [0, y - 0.59, z], 0.006);
  for (const [dy, dz, m] of [[0.4, 0.09, "return"], [0.4, -0.09, "supply"], [-0.4, 0.09, "supply"], [-0.4, -0.09, "return"]] as const) {
    b.cyl(m, 0.038, 0.1, [0.32, y + dy, z + dz], "x").flange(0.038, [0.38, y + dy, z + dz], "x");
  }
}

function pumps(b: Builder) {
  for (const x of [-0.21, 0.21]) {
    const z = 0.3;
    b.box("galvanized", [0.26, 0.03, 0.34], [x, 0.175, z], 0.005);
    b.cyl("graphite", 0.125, 0.15, [x, 0.3, z], "y", 36).cyl("graphite", 0.145, 0.03, [x, 0.375, z], "y", 36);
    b.cyl("graphite", 0.075, 0.03, [x, 0.21, z], "y");
    b.cyl("supply", 0.044, 0.08, [x, 0.3, z - 0.16], "z").flange(0.044, [x, 0.3, z - 0.2], "z");
    b.cyl("steel", 0.05, 0.08, [x, 0.42, z]);
    b.cyl("paint", 0.098, 0.34, [x, 0.63, z], "y", 32);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      b.box("paint", [0.026, 0.29, 0.006], [x + Math.cos(a) * 0.106, 0.62, z + Math.sin(a) * 0.106], 0, [0, -a, 0]);
    }
    b.cyl("graphite", 0.118, 0.03, [x, 0.455, z], "y", 32);
    b.cyl("graphite", 0.112, 0.07, [x, 0.835, z], "y", 32, 0.096).cyl("dark", 0.075, 0.006, [x, 0.873, z], "y", 24);
    b.box("graphite", [0.11, 0.12, 0.06], [x, 0.66, z + 0.135], 0.01).cyl("dark", 0.013, 0.04, [x, 0.585, z + 0.14], "y", 10);
  }
  b.pipe("supply", 0.044, [[-0.21, 0.3, 0.09], [-0.21, 0.3, 0.02], [0.21, 0.3, 0.02], [0.21, 0.3, 0.09]], 0.05);
}

function filtration(b: Builder) {
  const x = 0.3, z = -0.12;
  b.cyl("steel", 0.095, 0.4, [x, 1.68, z], "y", 36).dome("steel", 0.095, 0.05, [x, 1.48, z], true);
  b.cyl("graphite", 0.122, 0.026, [x, 1.885, z], "y", 36).cyl("graphite", 0.122, 0.026, [x, 1.918, z], "y", 36).dome("steel", 0.095, 0.035, [x, 1.931, z]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.cyl("galvanized", 0.011, 0.085, [x + Math.cos(a) * 0.109, 1.902, z + Math.sin(a) * 0.109], "y", 6);
  }
  b.ring("galvanized", 0.036, 0.007, [x, 2.0, z], "z", 24);
  b.cyl("supply", 0.04, 0.12, [x, 1.76, z + 0.14], "z").flange(0.04, [x, 1.76, z + 0.21], "z");
  b.cyl("supply", 0.04, 0.12, [x, 1.58, z - 0.14], "z").flange(0.04, [x, 1.58, z - 0.21], "z");
  b.cyl("steel", 0.014, 0.08, [x, 1.4, z], "y", 12).box("dark", [0.07, 0.014, 0.018], [x + 0.02, 1.38, z]);
  // Pressure gauge
  b.cyl("steel", 0.007, 0.07, [x - 0.1, 1.68, z + 0.05], "x", 8).cyl("dark", 0.036, 0.018, [x - 0.14, 1.68, z + 0.06], "z", 24).cyl("paint", 0.03, 0.004, [x - 0.14, 1.68, z + 0.071], "z", 24);
}

function controls(b: Builder) {
  const z = 0.4;
  b.box("paint", [0.78, 0.56, 0.2], [0, 1.72, z], 0.012);
  b.box("graphite", [0.74, 0.52, 0.012], [0, 1.72, z + 0.104], 0.005);
  b.box("dark", [0.3, 0.2, 0.014], [-0.17, 1.8, z + 0.112], 0.006).box("screen", [0.262, 0.162, 0.006], [-0.17, 1.8, z + 0.119]);
  // Screen content: three bars and a trend, drawn as geometry
  for (let i = 0; i < 3; i++) b.box("dark", [0.06, 0.03, 0.002], [-0.255 + i * 0.085, 1.85, z + 0.123]);
  for (let i = 0; i < 9; i++) b.box("dark", [0.018, 0.02 + 0.05 * Math.abs(Math.sin(i * 0.9 + 1)), 0.002], [-0.275 + i * 0.026, 1.765, z + 0.123]);
  for (let i = 0; i < 4; i++) b.cyl("steel", 0.017, 0.012, [0.1 + i * 0.065, 1.86, z + 0.115], "z", 18);
  b.cyl("dark", 0.034, 0.03, [0.13, 1.74, z + 0.12], "z", 24).box("steel", [0.012, 0.05, 0.012], [0.13, 1.74, z + 0.138]);
  b.louvre("graphite", 0.3, 0.12, [0.17, 1.56, z + 0.106], 6);
  for (let i = 0; i < 5; i++) b.cyl("dark", 0.013, 0.05, [-0.3 + i * 0.06, 1.42, z], "y", 10);
  // Sensor heads with their cables
  for (let i = 0; i < 3; i++) {
    const x = -0.3 + i * 0.06;
    b.pipe("dark", 0.006, [[x, 1.42, z], [x, 1.32 - i * 0.05, z], [x - 0.02 + i * 0.09, 1.24 - i * 0.05, z - 0.06]], 0.04, 6);
    b.cyl("steel", 0.014, 0.05, [x - 0.02 + i * 0.09, 1.22 - i * 0.05, z - 0.06], "y", 12);
  }
}

function manifold(b: Builder) {
  const lines = [
    [-0.3, 0.12, "return"], [0.3, 0.12, "supply"], [-0.3, -0.36, "supply"], [0.3, -0.36, "return"],
  ] as const;
  for (const [x, z, m] of lines) {
    b.pipe(m, 0.054, m === "supply" ? [[x, 1.98, z], [x, 2.62, z]] : [[x, 2.62, z], [x, 1.98, z]]);
    b.flange(0.054, [x, 2.6, z], "y").flange(0.054, [x, 2.32, z], "y");
    // Butterfly valve body and lever
    b.cyl("graphite", 0.085, 0.05, [x, 2.385, z]).cyl("steel", 0.012, 0.1, [x, 2.385, z + 0.12], "z", 10);
    b.box("dark", [0.02, 0.15, 0.012], [x, 2.44, z + 0.175], 0.004);
  }
  b.pipe("supply", 0.048, [[-0.3, 2.02, -0.36], [-0.3, 2.02, -0.06], [0.3, 2.02, -0.06], [0.3, 2.02, 0.12]], 0.09);
  b.pipe("return", 0.048, [[0.3, 2.1, -0.36], [0.02, 2.1, -0.36], [0.02, 2.1, 0.12], [-0.3, 2.1, 0.12]], 0.09);
  b.box("galvanized", [0.9, 0.03, 0.06], [0, 2.225, 0.12], 0.005).box("galvanized", [0.9, 0.03, 0.06], [0, 2.225, -0.36], 0.005);
}

function doors(b: Builder) {
  for (const s of [-1, 1]) {
    const x = s * 0.2475;
    b.box("graphite", [0.488, 1.98, 0.03], [x, 1.18, D], 0.007);
    b.louvre("graphite", 0.38, 0.36, [x, 0.46, D + 0.014], 14);
    b.box("steel", [0.014, 0.24, 0.022], [s * 0.045, 1.2, D + 0.028], 0.005);
    for (const y of [0.35, 1.18, 2.02]) b.cyl("dark", 0.011, 0.07, [s * 0.488, y, D + 0.014], "y", 10);
  }
  b.box("dark", [0.3, 0.2, 0.01], [-0.2475, 1.8, D + 0.014], 0.004).box("screen", [0.262, 0.162, 0.006], [-0.2475, 1.8, D + 0.02]);
}

function panels(b: Builder) {
  for (const s of [-1, 1]) {
    b.box("graphite", [0.022, 1.98, 1.14], [s * (W + 0.002), 1.18, 0], 0.006);
    for (const z of [-0.28, 0.28]) b.box("graphite", [0.012, 1.7, 0.44], [s * (W + 0.014), 1.18, z], 0.005);
  }
  b.box("graphite", [0.98, 1.98, 0.022], [0, 1.18, -D], 0.006);
  b.box("graphite", [1.02, 0.03, 1.22], [0, 2.205, 0], 0.008);
}

export const coolantDistributionUnit: ModelDef = {
  id: "coolant-distribution-unit",
  azimuth: 0.52,
  polar: 1.32,
  closed: { target: [0, 1.32, 0], fit: [1.9, 2.95] },
  exploded: { target: [0.02, 1.72, 0.1], fit: [4.4, 3.75] },
  parts: [
    { id: "frame", anchor: [0, 1.2, 0], explode: [0, 0, 0], build: frame },
    { id: "heat-exchanger", anchor: [-0.1, 0.95, -0.12], explode: [-1.42, -0.05, 0.1], build: heatExchanger },
    { id: "pumps", anchor: [0.24, 0.66, 0.38], explode: [1.4, -0.02, 0.1], build: pumps },
    { id: "filtration", anchor: [0.32, 1.7, -0.06], explode: [1.0, 0.12, 0.05], build: filtration },
    { id: "controls", anchor: [-0.2, 1.88, 0.51], explode: [-1.35, 0.42, 0.25], build: controls },
    { id: "manifold", anchor: [0.3, 2.46, 0.12], explode: [0, 0.72, 0], build: manifold },
    { id: "doors", anchor: [0, 1.2, 0.6], explode: [0, 0, 0], build: doors, motion: "fade" },
    { id: "panels", anchor: [0, 1.2, 0], explode: [0, 0, 0], build: panels, motion: "fade" },
  ],
};
