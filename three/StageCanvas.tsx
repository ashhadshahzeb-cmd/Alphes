"use client";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { NeutralToneMapping } from "three";

type Props = { children: ReactNode; active: boolean; onReady: () => void; onFail: () => void; maxDpr?: number };

export function StageCanvas({ children, active, onReady, onFail, maxDpr = 2 }: Props) {
  const [ceiling, setCeiling] = useState(maxDpr);
  return (
    <SceneBoundary onFail={onFail}>
      <Canvas
        aria-hidden="true"
        dpr={[1, ceiling]}
        shadows="percentage"
        frameloop={active ? "always" : "never"}
        camera={{ fov: 24, position: [0, 2, 10] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping, toneMappingExposure: 1 }}
        style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
      >
        <PerformanceMonitor onDecline={() => setCeiling((c) => Math.max(1, c - 0.5))} />
        <Watch onReady={onReady} onFail={onFail} />
        {children}
      </Canvas>
    </SceneBoundary>
  );
}

/** Reports the first drawn frames, and a lost graphics context, to the page. */
function Watch({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const gl = useThree((s) => s.gl);
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    // Shadows are drawn at the start, then only when a part moves. See Part in Model.tsx.
    gl.shadowMap.autoUpdate = false;
    if (frames.current < 6) gl.shadowMap.needsUpdate = true;
    if (frames.current === 3) onReady();
  });
  useEffect(() => {
    const el = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      // React Three Fiber drops the context itself when a scene unmounts. Only a live canvas counts.
      if (el.isConnected) onFail();
    };
    el.addEventListener("webglcontextlost", lost);
    return () => el.removeEventListener("webglcontextlost", lost);
  }, [gl, onFail]);
  return null;
}

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
