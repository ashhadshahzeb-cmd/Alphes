"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import {
  Box3, BoxGeometry, EdgesGeometry, Group, InstancedMesh, LineBasicMaterial, LineSegments, MathUtils, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3, type BufferGeometry,
} from "three";
import { motion } from "@/lib/motion";
import { Builder, rotorGeometry, type Axis, type PartMesh } from "./builder";
import { createMaterials, type MaterialSet } from "./materials";
import type { FanGroup, Instances, PartDef } from "./model.types";

/** What a scene asks of its model. Read every frame, so changing it never re-renders React. */
export type Drive = {
  /** 0 is home, 1 is fully exploded. */
  amount: (partId: string) => number;
  /** 0 is still, 1 is full flow. Drives pipes and fans. */
  flow: number;
  /** Narrows sideways travel on tall screens. */
  spread: number;
  /** Jump to the target instead of easing. Used for still renders. */
  snap: boolean;
};
export type LiveAmounts = Map<string, number>;

/** Geometry is built once per part and shared by every scene that shows it. */
const cache = new WeakMap<PartDef["build"], PartMesh[]>();
function meshesOf(build: PartDef["build"]): PartMesh[] {
  let meshes = cache.get(build);
  if (!meshes) {
    const b = new Builder();
    build(b);
    meshes = b.build();
    cache.set(build, meshes);
  }
  return meshes;
}
const rotors = new Map<number, BufferGeometry>();
function rotorOf(radius: number) {
  let g = rotors.get(radius);
  if (!g) rotors.set(radius, (g = rotorGeometry(radius)));
  return g;
}

type ModelProps = {
  parts: readonly PartDef[];
  drive: RefObject<Drive>;
  live: RefObject<LiveAmounts>;
  /** Flow pulses per meter of pipe. Large scenes need fewer. */
  pulses?: number;
};

export function Model({ parts, drive, live, pulses = 1.1 }: ModelProps) {
  const materials = useMemo(() => createMaterials(pulses), [pulses]);
  useEffect(() => () => Object.values(materials).forEach((m) => m instanceof MeshStandardMaterial && m.dispose()), [materials]);

  useFrame((_, delta) => {
    const { uFlow, uTime } = materials.flow;
    uFlow.value = drive.current.snap ? drive.current.flow : MathUtils.damp(uFlow.value, drive.current.flow, 3, delta);
    if (!motion.paused) uTime.value = (uTime.value + Math.min(delta, 0.1) * uFlow.value) % 1000;
  });

  return (
    <group dispose={null}>
      {parts.map((part) => (
        <Part key={part.id} part={part} materials={materials} drive={drive} live={live} />
      ))}
    </group>
  );
}

type PartProps = { part: PartDef; materials: MaterialSet; drive: RefObject<Drive>; live: RefObject<LiveAmounts> };

function Part({ part, materials, drive, live }: PartProps) {
  const group = useRef<Group>(null);
  const meshes = useMemo(() => meshesOf(part.build), [part.build]);
  const fades = part.motion === "fade";

  const own = useMemo(() => {
    if (!fades) return null;
    const outline = new LineSegments(outlineOf(meshes), new LineBasicMaterial({ color: "#4a5d56", transparent: true, opacity: 0 }));
    const clones = new Map(meshes.map(({ material }) => [material, materials[material].clone()] as const));
    return { outline, clones };
  }, [fades, meshes, materials]);
  useEffect(
    () => () => {
      own?.clones.forEach((m) => m.dispose());
      own?.outline.material.dispose();
    },
    [own],
  );

  useFrame(({ gl }, delta) => {
    const g = group.current;
    if (!g) return;
    const { amount, spread, snap } = drive.current;
    const target = amount(part.id);
    const before = live.current.get(part.id) ?? 0;
    const now = snap || Math.abs(target - before) < 0.0004 ? target : MathUtils.damp(before, target, 5, Math.min(delta, 0.1));
    live.current.set(part.id, now);
    if (now !== before) gl.shadowMap.needsUpdate = true;
    g.position.set(part.explode[0] * now * spread, part.explode[1] * now, part.explode[2] * now);
    if (part.motion === "retract") {
      g.scale.y = 1 - now * 0.97;
      g.position.y += now * 0.24;
    }
    if (own) {
      own.clones.forEach((m) => {
        m.opacity = 1 - now;
        m.transparent = now > 0.001;
        m.depthWrite = now < 0.4;
      });
      own.outline.material.opacity = now * 0.55;
      own.outline.visible = now > 0.02;
      for (const child of g.children) {
        if (child instanceof Mesh) {
          child.visible = now < 0.985;
          child.castShadow = now < 0.5;
        }
      }
    }
  });

  return (
    <group ref={group} name={part.id}>
      {meshes.map(({ material, geometry }) => (
        <mesh key={material} geometry={geometry} material={own?.clones.get(material) ?? materials[material]} castShadow receiveShadow />
      ))}
      {own && <primitive object={own.outline} />}
      {part.instances?.map((set, i) => <InstanceSet key={i} set={set} materials={materials} />)}
      {part.fans && <Fans fans={part.fans} materials={materials} drive={drive} />}
    </group>
  );
}

function outlineOf(meshes: readonly PartMesh[]) {
  const bounds = new Box3();
  for (const { geometry } of meshes) {
    geometry.computeBoundingBox();
    if (geometry.boundingBox) bounds.union(geometry.boundingBox);
  }
  const size = bounds.getSize(new Vector3());
  const center = bounds.getCenter(new Vector3());
  const box = new BoxGeometry(size.x, size.y, size.z).translate(center.x, center.y, center.z);
  const edges = new EdgesGeometry(box);
  box.dispose();
  return edges;
}

function InstanceSet({ set, materials }: { set: Instances; materials: MaterialSet }) {
  const meshes = useMemo(() => meshesOf(set.build), [set.build]);
  const refs = useRef<(InstancedMesh | null)[]>([]);
  useLayoutEffect(() => {
    const m = new Matrix4();
    for (const mesh of refs.current) {
      if (!mesh) continue;
      set.at.forEach((p, i) => mesh.setMatrixAt(i, m.makeRotationY(set.turn?.[i] ?? 0).setPosition(...p)));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [set]);
  return meshes.map(({ material, geometry }, i) => (
    <instancedMesh key={material} ref={(r) => void (refs.current[i] = r)} args={[geometry, materials[material], set.at.length]} castShadow receiveShadow />
  ));
}

const axisTurn: Record<Axis, Quaternion> = {
  y: new Quaternion(),
  z: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
  x: new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2),
};
const UP = new Vector3(0, 1, 0);
const ONE = new Vector3(1, 1, 1);

function Fans({ fans, materials, drive }: { fans: FanGroup; materials: MaterialSet; drive: RefObject<Drive> }) {
  const mesh = useRef<InstancedMesh>(null);
  const angle = useRef(0);
  const scratch = useMemo(() => ({ m: new Matrix4(), q: new Quaternion(), p: new Vector3() }), []);
  const place = (turned: number) => {
    if (!mesh.current) return;
    fans.at.forEach((at, i) => {
      scratch.q.setFromAxisAngle(UP, turned + i * 1.3).premultiply(axisTurn[fans.axis]);
      mesh.current?.setMatrixAt(i, scratch.m.compose(scratch.p.set(...at), scratch.q, ONE));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => {
    place(0);
    mesh.current?.computeBoundingSphere();
  });
  useFrame((_, delta) => {
    if (motion.paused || drive.current.flow < 0.01) return;
    angle.current += Math.min(delta, 0.05) * (fans.speed ?? 8) * drive.current.flow;
    place(angle.current);
  });
  return <instancedMesh ref={mesh} args={[rotorOf(fans.radius), materials.galvanized, fans.at.length]} />;
}
