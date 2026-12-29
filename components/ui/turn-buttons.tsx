"use client";
import type { RefObject } from "react";
import { toggleMotion, usePaused } from "@/lib/motion";
import type { Turn } from "@/three/turn";
import { control } from "./button";

/** Stops everything that moves by itself, on every model. */
export function PauseButton({ onInk = false, float = false, className = "" }: { onInk?: boolean; float?: boolean; className?: string }) {
  const paused = usePaused();
  return (
    <button type="button" aria-label={paused ? "Start motion" : "Pause motion"} onClick={toggleMotion} className={`grid size-11 shrink-0 place-items-center ${control[float ? "float" : onInk ? "ink" : "light"]} ${className}`}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d={paused ? "M6 3.5v13l10.5-6.5z" : "M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"} /></svg>
    </button>
  );
}

/** The button route to what dragging does. */
export function TurnButtons({ turn, onInk = false, float = false }: { turn: RefObject<Turn>; onInk?: boolean; float?: boolean }) {
  const look = `grid size-11 place-items-center ${control[float ? "float" : onInk ? "ink" : "light"]}`;
  const by = (amount: number) => () => void (turn.current.azimuth += amount);
  return (
    <div className="flex gap-2">
      <PauseButton onInk={onInk} float={float} />
      <button type="button" aria-label="Rotate model left" onClick={by(-0.5)} className={look}>
        <Arrow />
      </button>
      <button type="button" aria-label="Rotate model right" onClick={by(0.5)} className={look}>
        <Arrow flip />
      </button>
    </div>
  );
}
function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={flip ? "-scale-x-100" : ""}>
      <path d="M4 9.5C5.5 5 11 3.5 14.5 6.5S17 15 13 16.5M4 9.5 3 4.5M4 9.5l5-1" />
    </svg>
  );
}
