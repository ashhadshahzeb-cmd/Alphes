"use client";
import { useEffect, type RefObject } from "react";

export type Turn = { azimuth: number; polar: number; dragging: boolean };
export const restingTurn = (): Turn => ({ azimuth: 0, polar: 0, dragging: false });

/**
 * Horizontal drag turns the model. touch-action: pan-y leaves vertical swipes
 * to the page, so the model never traps scrolling on a touch screen.
 */
export function useDragToTurn(element: RefObject<HTMLElement | null>, turn: RefObject<Turn>, enabled: boolean) {
  useEffect(() => {
    const el = element.current;
    if (!el || !enabled) return;
    let last: { x: number; y: number; id: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("a, button, input, label")) return;
      last = { x: e.clientX, y: e.clientY, id: e.pointerId };
      turn.current.dragging = true;
      if (e.pointerType === "mouse") el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!last || last.id !== e.pointerId) return;
      turn.current.azimuth -= ((e.clientX - last.x) / el.clientWidth) * 4.5;
      if (e.pointerType === "mouse") {
        turn.current.polar = Math.min(0.4, Math.max(-0.6, turn.current.polar - ((e.clientY - last.y) / el.clientHeight) * 1.6));
      }
      last = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    const up = () => {
      last = null;
      turn.current.dragging = false;
    };
    el.style.touchAction = "pan-y";
    el.style.cursor = "grab";
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.style.cursor = "";
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [element, turn, enabled]);
}
