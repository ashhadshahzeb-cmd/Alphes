import { useSyncExternalStore } from "react";

/** One switch for all motion that runs by itself: coolant flow, fans and camera sway. Scenes read it every frame. */
export const motion = { paused: false };
const listeners = new Set<() => void>();

export function toggleMotion() {
  motion.paused = !motion.paused;
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));
export const usePaused = () => useSyncExternalStore(subscribe, () => motion.paused, () => false);
