"use client";
import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

/**
 * Decides, once per visit, whether to run live 3D or show labelled stills.
 * Stills win for reduced motion, data saving, missing WebGL, software
 * rendering and very small devices. ?render=static and ?render=3d override.
 */
type Mode = "pending" | "3d" | "static";
let mode: Mode = "pending";
let watching = false;
const listeners = new Set<() => void>();

function set(next: Mode) {
  if (next === mode) return;
  mode = next;
  // CSS reads this to swap the pinned sequence for the still sheet.
  if (next === "static") document.documentElement.dataset.render = "static";
  else if (document.documentElement.dataset.render === "static") delete document.documentElement.dataset.render;
  listeners.forEach((l) => l());
}

function decide(): Mode {
  const forced = document.documentElement.dataset.render;
  if (forced === "static") return "static";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return "static";
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (forced === "3d") return "3d";
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return "static";
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) return "static";
  return "3d";
}

/** Switches the whole site to stills. Called when a live scene fails. */
export function switchToStills() {
  set("static");
}

function watch() {
  if (watching) return;
  watching = true;
  set(decide());
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => {
    if (e.matches) set("static");
    else {
      delete document.documentElement.dataset.render;
      set(decide());
    }
  });
}

/**
 * Holds 3D back so it never competes with first paint. A mouse means a desktop:
 * wait for load and an idle moment. Touch means a phone: wait for the first touch or scroll.
 */
let open = false;
let queued = false;
const gateListeners = new Set<() => void>();
function queueGate() {
  if (queued) return;
  queued = true;
  const release = () => {
    if (open) return;
    open = true;
    watch();
    gateListeners.forEach((l) => l());
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.render === "static") return release();
  if (matchMedia("(pointer: coarse)").matches) {
    for (const type of ["pointerdown", "touchstart", "scroll", "keydown"] as const) addEventListener(type, release, { once: true, passive: true });
    return;
  }
  const whenIdle = () => ("requestIdleCallback" in window ? requestIdleCallback(release, { timeout: 1200 }) : setTimeout(release, 200));
  if (document.readyState === "complete") whenIdle();
  else addEventListener("load", whenIdle, { once: true });
}

const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));
const subscribeGate = (l: () => void) => (gateListeners.add(l), () => void gateListeners.delete(l));

export type StageState = { mode: Mode; mount: boolean; active: boolean; ready: boolean; onReady: () => void; onFail: () => void };

/** With release, the scene is dropped when it is far off screen. Use it for secondary models. */
export function useStage(element: RefObject<HTMLElement | null>, release = false): StageState {
  const current = useSyncExternalStore(subscribe, () => mode, () => "pending" as const);
  const gate = useSyncExternalStore(subscribeGate, () => open, () => false);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    queueGate();
    const el = element.current;
    if (!el) return;
    const nearby = new IntersectionObserver((all) => {
      // A fast scroll can report several changes at once. Only the last one is current.
      if (all.at(-1)?.isIntersecting) setNear(true);
      else if (release) {
        setNear(false);
        setReady(false);
      }
    }, { rootMargin: "700px 0px" });
    const onScreen = new IntersectionObserver((all) => setActive(Boolean(all.at(-1)?.isIntersecting)));
    nearby.observe(el);
    onScreen.observe(el);
    return () => {
      nearby.disconnect();
      onScreen.disconnect();
    };
  }, [element, release]);

  const live = current === "3d";
  return { mode: current, mount: live && gate && near, active, ready: live && ready, onReady: () => setReady(true), onFail: switchToStills };
}
