import type { Builder, Vec3 } from "../builder";
import type { ModelDef, PartDef } from "../model.types";
import { dryCooler } from "./dry-cooler";
import { hallParts } from "./modular-data-hall";
import { powerModule } from "./power-module";

/**
 * The whole site: hall in the middle, power on the left, heat rejection on the
 * right. It reuses the product models, so a change there shows up here.
 */
export type Placed = { readonly at: Vec3; readonly turn: number; readonly parts: readonly PartDef[] };

function yard(b: Builder) {
  b.box("concrete", [26.6, 0.24, 12], [0.9, -0.1, 0], 0.03);
  for (const x of [-12.4, -6.6, 6.9, 14.2]) b.box("graphite", [0.02, 0.006, 11.9], [x, 0.022, 0]);
  // Cable route from power to hall
  b.box("galvanized", [1.7, 0.1, 0.5], [-6.8, 2.6, -1.2], 0.01).box("galvanized", [1.7, 0.1, 0.5], [-6.8, 2.6, 1.2], 0.01);
  for (let i = 0; i < 4; i++) for (const z of [-1.2, 1.2]) b.cyl("dark", 0.045, 1.72, [-6.8, 2.68, z - 0.17 + i * 0.11], "x", 10);
  // Facility loop: cold water back from the coolers, hot water out to them
  const cold = { x: 6.75, y: 2.5, z: 4.0 }, hot = { x: 7.1, y: 2.78, z: 4.4 };
  for (const row of [-1.45, 1.45]) {
    const aisle = row - Math.sign(row) * 0.36, edge = row + Math.sign(row) * 0.42;
    b.pipe("supply", 0.07, [[cold.x, cold.y, edge], [3.25, cold.y, edge], [3.25, 2.34, edge]], 0.12);
    b.pipe("supply", 0.07, [[4.5, cold.y, edge], [4.5, 2.34, edge]]);
    b.pipe("return", 0.07, [[3.65, 2.34, aisle], [3.65, hot.y, aisle], [hot.x, hot.y, aisle]], 0.12);
    b.pipe("return", 0.07, [[4.9, 2.34, aisle], [4.9, hot.y, aisle]]);
  }
  // One main each way, with a branch to the first cooler
  b.pipe("return", 0.1, [[hot.x, hot.y, -1.2], [hot.x, hot.y, hot.z], [hot.x, 0.3, hot.z], [11.98, 0.3, hot.z], [11.98, 0.3, 3.36]], 0.25);
  b.pipe("return", 0.09, [[8.78, 0.3, hot.z], [8.78, 0.3, 3.36]]);
  b.pipe("supply", 0.1, [[12.82, 0.42, 3.36], [12.82, 0.42, cold.z], [cold.x, 0.42, cold.z], [cold.x, cold.y, cold.z], [cold.x, cold.y, -1.95]], 0.25);
  b.pipe("supply", 0.09, [[9.62, 0.42, 3.36], [9.62, 0.42, cold.z]]);
  for (const z of [-1.5, 1.4, 3.6]) {
    b.box("galvanized", [0.07, 2.5, 0.07], [6.92, 1.25, z], 0.005).box("galvanized", [0.6, 0.06, 0.07], [6.92, 2.37, z], 0.005).box("galvanized", [0.24, 0.02, 0.24], [6.92, 0.03, z]);
  }
}

const still: Vec3 = [0, 0, 0];

/** Joins parts that never move here, so they cost one draw call per material instead of one set each. */
const fuse = (id: string, parts: readonly PartDef[]): PartDef => ({
  id, anchor: still, explode: still,
  build: (b) => parts.forEach((p) => p.build(b)),
  instances: parts.flatMap((p) => p.instances ?? []),
});

const { roof, nearWall, ...hallFixed } = hallParts;
const lifts = ["enclosure", "service-doors"];
const powerMoving = powerModule.parts
  .filter((p) => lifts.includes(p.id))
  .map((p): PartDef => ({ ...p, id: `power:${p.id}`, explode: p.id === "enclosure" ? [0, 1.9, 0] : still }));

// Two identical coolers, turned so the header end faces the front of the site.
const coolerAt: Vec3[] = [[9.2, 0, 0], [12.4, 0, 0]];
const coolerTurn = -Math.PI / 2;
const coolerFans = dryCooler.parts.find((p) => p.fans)?.fans;
const cooler = fuse("cooler", dryCooler.parts);
const coolers: PartDef = {
  id: "coolers", anchor: still, explode: still, build: () => {},
  instances: [{ build: cooler.build, at: coolerAt, turn: coolerAt.map(() => coolerTurn) }],
  ...(coolerFans && { fans: { ...coolerFans, at: coolerAt.flatMap(([cx]) => coolerFans.at.map(([x, y, z]): Vec3 => [cx - z, y, x])) } }),
};

export const plant: readonly Placed[] = [
  { at: still, turn: 0, parts: [fuse("site", [{ id: "yard", anchor: still, explode: still, build: yard }, ...Object.values(hallFixed)]), roof, nearWall, coolers] },
  { at: [-9.5, 0, 0], turn: -Math.PI / 2, parts: [fuse("power:fixed", powerModule.parts.filter((p) => !lifts.includes(p.id))), ...powerMoving] },
];

export type PlantFocus = "overview" | "data-hall" | "power" | "liquid-cooling" | "heat-rejection";

export const plantViews: Record<PlantFocus, Omit<ModelDef, "id" | "parts" | "exploded">> = {
  overview: { azimuth: 0.5, polar: 1.08, closed: { target: [1.1, 1.5, 0], fit: [28.5, 14.5] } },
  "data-hall": { azimuth: 0.32, polar: 0.98, closed: { target: [-1.6, 1.4, 0.6], fit: [11.6, 7.8] } },
  power: { azimuth: -0.95, polar: 1.12, closed: { target: [-9.6, 1.7, 0.4], fit: [9.8, 7.2] } },
  "liquid-cooling": { azimuth: 0.42, polar: 1.0, closed: { target: [3.2, 1.8, 1.2], fit: [7.4, 5.6] } },
  "heat-rejection": { azimuth: 0.72, polar: 1.02, closed: { target: [10.4, 1.4, 1.0], fit: [9.6, 6.8] } },
};
