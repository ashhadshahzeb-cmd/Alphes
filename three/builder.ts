import {
  BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Euler, ExtrudeGeometry, Matrix4, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { MaterialKey } from "./materials";

export type Vec3 = readonly [number, number, number];
export type Axis = "x" | "y" | "z";
export type PartMesh = { material: MaterialKey; geometry: BufferGeometry };

const HALF_PI = Math.PI / 2;
const axisRotation: Record<Axis, Vec3> = { x: [0, 0, HALF_PI], y: [0, 0, 0], z: [HALF_PI, 0, 0] };

/**
 * Collects simple solids and merges them into one mesh per material, so a
 * detailed part still costs only a few draw calls. Units are meters.
 */
export class Builder {
  private readonly solids = new Map<MaterialKey, BufferGeometry[]>();

  private add(material: MaterialKey, geometry: BufferGeometry, at: Vec3, rotation: Vec3 = [0, 0, 0]) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const name of Object.keys(flat.attributes)) {
      if (name !== "position" && name !== "normal" && name !== "uv") flat.deleteAttribute(name);
    }
    flat.clearGroups();
    flat.applyMatrix4(
      new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rotation)), new Vector3(1, 1, 1)),
    );
    const list = this.solids.get(material);
    if (list) list.push(flat);
    else this.solids.set(material, [flat]);
    return this;
  }

  /** Box centered on `at`. `bevel` rounds the edges so they catch light. */
  box(material: MaterialKey, size: Vec3, at: Vec3, bevel = 0, rotation?: Vec3) {
    const geometry = bevel > 0 ? new RoundedBoxGeometry(...size, 2, Math.min(bevel, Math.min(...size) * 0.49)) : new BoxGeometry(...size);
    return this.add(material, geometry, at, rotation);
  }

  cyl(material: MaterialKey, radius: number, length: number, at: Vec3, axis: Axis = "y", segments = 28, topRadius = radius) {
    return this.add(material, new CylinderGeometry(topRadius, radius, length, segments), at, axisRotation[axis]);
  }

  dome(material: MaterialKey, radius: number, height: number, at: Vec3, down = false) {
    const g = new SphereGeometry(radius, 28, 8, 0, Math.PI * 2, 0, HALF_PI);
    g.scale(1, height / radius, 1);
    return this.add(material, g, at, down ? [Math.PI, 0, 0] : undefined);
  }

  ring(material: MaterialKey, radius: number, thickness: number, at: Vec3, axis: Axis = "y", segments = 40) {
    // A torus lies in the XY plane, facing z.
    const rotation: Vec3 = axis === "z" ? [0, 0, 0] : axis === "y" ? [HALF_PI, 0, 0] : [0, HALF_PI, 0];
    return this.add(material, new TorusGeometry(radius, thickness, 8, segments), at, rotation);
  }

  /** Pipe flange pair with a gasket line and bolt heads. */
  flange(radius: number, at: Vec3, axis: Axis = "y", bolts = 8) {
    const outer = radius * 1.75;
    const t = radius * 0.32;
    const shift = (d: number): Vec3 => [at[0] + (axis === "x" ? d : 0), at[1] + (axis === "y" ? d : 0), at[2] + (axis === "z" ? d : 0)];
    this.cyl("steel", outer, t, shift(-t * 0.6), axis, 32);
    this.cyl("steel", outer, t, shift(t * 0.6), axis, 32);
    this.cyl("dark", outer * 0.94, t * 0.3, at, axis, 32);
    for (let i = 0; i < bolts; i++) {
      const a = ((i + 0.5) / bolts) * Math.PI * 2;
      const u = Math.cos(a) * radius * 1.42;
      const v = Math.sin(a) * radius * 1.42;
      const p: Vec3 = axis === "y" ? [at[0] + u, at[1], at[2] + v] : axis === "x" ? [at[0], at[1] + u, at[2] + v] : [at[0] + u, at[1] + v, at[2]];
      this.cyl("galvanized", radius * 0.14, t * 3.6, p, axis, 6);
    }
    return this;
  }

  /** Extruded outline, centered on its depth. */
  plate(material: MaterialKey, outline: readonly (readonly [number, number])[], depth: number, at: Vec3, rotation?: Vec3) {
    const shape = new Shape();
    outline.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
    const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    return this.add(material, g, at, rotation);
  }

  /** Slatted grille facing z. */
  louvre(material: MaterialKey, width: number, height: number, at: Vec3, count: number, faceX = false) {
    this.box("dark", faceX ? [0.012, height, width] : [width, height, 0.012], at);
    for (let i = 0; i < count; i++) {
      const y = at[1] - height / 2 + ((i + 0.5) / count) * height;
      const slat = (height / count) * 0.72;
      if (faceX) this.box(material, [0.008, slat, width], [at[0] + 0.02, y, at[2]], 0, [0, 0, 0.6]);
      else this.box(material, [width, slat, 0.008], [at[0], y, at[2] + 0.02], 0, [-0.6, 0, 0]);
    }
    return this;
  }

  /** Pipe along a route with swept elbows. Coolant flows from the first point to the last. */
  pipe(material: MaterialKey, radius: number, route: readonly Vec3[], bend = radius * 3, segments = 16) {
    const ends = [[route[0]!, route[1]!], [route[route.length - 1]!, route[route.length - 2]!]] as const;
    for (const [end, next] of ends) {
      const cap = new CylinderGeometry(radius, radius, 0.004, segments);
      cap.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...end).sub(new Vector3(...next)).normalize()));
      this.add(material, cap, end);
    }
    return this.add(material, pipeGeometry(radius, route, bend, segments), [0, 0, 0]);
  }

  build(): PartMesh[] {
    return [...this.solids].map(([material, list]) => {
      const geometry = mergeGeometries(list);
      if (!geometry) throw new Error(`Could not merge ${material}`);
      list.forEach((g) => g.dispose());
      return { material, geometry };
    });
  }
}

function pipeGeometry(radius: number, route: readonly Vec3[], bend: number, sides: number): BufferGeometry {
  const corners = route.map((p) => new Vector3(...p));
  const path: Vector3[] = [corners[0]!];
  for (let i = 1; i < corners.length - 1; i++) {
    const [a, b, c] = [corners[i - 1]!, corners[i]!, corners[i + 1]!];
    const r = Math.min(bend, a.distanceTo(b) * 0.48, b.distanceTo(c) * 0.48);
    const from = b.clone().addScaledVector(a.clone().sub(b).normalize(), r);
    const to = b.clone().addScaledVector(c.clone().sub(b).normalize(), r);
    const steps = 7;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      path.push(from.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(to, t * t));
    }
  }
  path.push(corners[corners.length - 1]!);

  const tangents = path.map((p, i) => {
    const before = path[Math.max(0, i - 1)]!;
    const after = path[Math.min(path.length - 1, i + 1)]!;
    return after.clone().sub(before).normalize();
  });
  const normal = new Vector3(0, 1, 0);
  if (Math.abs(tangents[0]!.y) > 0.9) normal.set(1, 0, 0);
  normal.addScaledVector(tangents[0]!, -normal.dot(tangents[0]!)).normalize();

  const position: number[] = [];
  const normals: number[] = [];
  const uv: number[] = [];
  const turn = new Quaternion();
  let distance = 0;
  path.forEach((p, i) => {
    if (i > 0) {
      distance += p.distanceTo(path[i - 1]!);
      normal.applyQuaternion(turn.setFromUnitVectors(tangents[i - 1]!, tangents[i]!));
    }
    const side = new Vector3().crossVectors(tangents[i]!, normal);
    for (let s = 0; s <= sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      const n = normal.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
      position.push(p.x + n.x * radius, p.y + n.y * radius, p.z + n.z * radius);
      normals.push(n.x, n.y, n.z);
      uv.push(distance, s / sides); // u is meters along the pipe, so flow speed is even
    }
  });
  const index: number[] = [];
  const row = sides + 1;
  for (let i = 0; i < path.length - 1; i++) {
    for (let s = 0; s < sides; s++) {
      const a = i * row + s;
      index.push(a, a + 1, a + row, a + row, a + 1, a + row + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(index);
  return g;
}

/** Axial fan rotor with twisted blades. Spins around y before it is turned to its axis. */
export function rotorGeometry(radius: number, blades = 7): BufferGeometry {
  const list: BufferGeometry[] = [new CylinderGeometry(radius * 0.26, radius * 0.26, radius * 0.24, 20).toNonIndexed()];
  for (let i = 0; i < blades; i++) {
    const blade = new BoxGeometry(radius * 0.72, radius * 0.02, radius * 0.4, 5, 1, 1);
    const p = blade.getAttribute("position");
    for (let v = 0; v < p.count; v++) {
      const along = p.getX(v) / (radius * 0.72) + 0.5;
      const twist = 0.75 - along * 0.4;
      const z = p.getZ(v) * (0.75 + along * 0.4);
      const y = p.getY(v);
      p.setXYZ(v, p.getX(v) + radius * 0.6, y * Math.cos(twist) - z * Math.sin(twist), y * Math.sin(twist) + z * Math.cos(twist) + along * along * radius * 0.16);
    }
    blade.computeVertexNormals();
    blade.rotateY((i / blades) * Math.PI * 2);
    list.push(blade.toNonIndexed());
  }
  const merged = mergeGeometries(list);
  if (!merged) throw new Error("Could not merge rotor");
  return merged;
}
