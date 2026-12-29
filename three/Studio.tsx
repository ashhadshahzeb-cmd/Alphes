"use client";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useMemo } from "react";
import { Object3D } from "three";

/** Studio light built from softboxes in code, so no HDR file is fetched. */
export function Studio({ radius, center = [0, 0, 0], tone }: { radius: number; center?: readonly [number, number, number]; tone: "dark" | "light" }) {
  const target = useMemo(() => {
    const o = new Object3D();
    o.position.set(...center);
    return o;
  }, [center]);
  const dark = tone === "dark";
  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={dark ? 0.85 : 1.05}>
        <color attach="background" args={[dark ? "#1a2558" : "#737b9b"]} />
        <Lightformer form="rect" intensity={3.2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 5, 1]} color="#f4f8f9" />
        <Lightformer form="rect" intensity={2.4} position={[-7, 2.5, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#eef4f6" />
        <Lightformer form="rect" intensity={1.5} position={[7, 2, 2]} rotation-y={-Math.PI / 2} scale={[6, 1.2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.1} position={[0, 1.5, 8]} rotation-y={Math.PI} scale={[10, 1.4, 1]} color="#ffffff" />
      </Environment>
      <primitive object={target} />
      <directionalLight
        target={target}
        position={[center[0] - radius * 0.5, center[1] + radius * 2, center[2] + radius * 0.95]}
        intensity={dark ? 2.1 : 2.4}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.012 * Math.max(1, radius / 6)}
        shadow-radius={9}
        shadow-camera-left={-radius * 1.25}
        shadow-camera-right={radius * 1.25}
        shadow-camera-top={radius * 1.25}
        shadow-camera-bottom={-radius * 1.25}
        shadow-camera-near={0.1}
        shadow-camera-far={radius * 5}
      />
      <directionalLight position={[radius, radius * 0.6, -radius]} intensity={dark ? 0.9 : 0.7} color="#eaf1f3" />
      {/* On ink, a shadow under the slab would only show as a black fringe. */}
      {!dark && (
        <mesh rotation-x={-Math.PI / 2} position={[center[0], -0.002, center[2]]} receiveShadow>
          <planeGeometry args={[radius * 6, radius * 6]} />
          <shadowMaterial transparent opacity={0.13} />
        </mesh>
      )}
      {!dark && <ContactShadows frames={1} position={[center[0], 0.001, center[2]]} scale={radius * 3} far={radius * 0.6} blur={2.4} opacity={0.6} resolution={512} />}
    </>
  );
}
