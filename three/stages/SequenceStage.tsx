"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type RefObject } from "react";
import type { Drive } from "../Model";
import { coolantDistributionUnit as unit } from "../models/coolant-distribution-unit";
import type { ScreenPoints, View } from "../rig";
import { ProductScene } from "../scenes";
import { restingTurn } from "../turn";
import { sequenceSpread, sequenceView, type Layout } from "../views";

gsap.registerPlugin(ScrollTrigger);

export type SequenceStageProps = {
  section: RefObject<HTMLElement | null>;
  pin: RefObject<HTMLElement | null>;
  order: readonly string[];
  active: boolean;
  onReady: () => void;
  onFail: () => void;
};

type Label = { id: string; item: HTMLElement; line: SVGPolylineElement; dot: SVGRectElement; left: number; right: number; top: number; middle: number };

const STEP = 1.2;
const FIRST = 1.1;

/** Scroll drives one timeline. The timeline writes plain numbers, and the scene reads them each frame. */
export default function SequenceStage({ section, pin, order, active, onReady, onFail }: SequenceStageProps) {
  const layout = useRef<Layout>("wide");
  const state = useRef<Record<string, number>>({ doors: 0, panels: 0, flow: 0, time: 0 });
  const view = useRef<View>(sequenceView(unit, false, "wide"));
  const drive = useRef<Drive>({ amount: (id) => state.current[id] ?? 0, flow: 0, spread: 1, snap: false });
  const turn = useRef(restingTurn());
  const labels = useRef<Label[]>([]);
  const closeAt = FIRST + order.length * STEP + 0.9;

  useEffect(() => {
    const root = pin.current;
    if (!root || !section.current) return;
    const measure = () => {
      const box = root.getBoundingClientRect();
      layout.current = matchMedia("(min-width: 64rem)").matches ? "wide" : "tall";
      labels.current = order.flatMap((id) => {
        const item = root.querySelector<HTMLElement>(`[data-label="${id}"]`);
        const line = root.querySelector<SVGPolylineElement>(`[data-line="${id}"]`);
        const dot = root.querySelector<SVGRectElement>(`[data-dot="${id}"]`);
        if (!item || !line || !dot) return [];
        const r = item.getBoundingClientRect();
        return [{ id, item, line, dot, left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, middle: r.top - box.top + 14 }];
      });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(root);

    const s = state.current;
    for (const id of order) {
      s[id] = 0;
      s[`${id}:label`] = 0;
    }
    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: section.current, start: "top top", end: "bottom bottom", scrub: 0.4 },
    });
    tl.to(s, { doors: 1, panels: 1, duration: 0.8 }, 0.25);
    order.forEach((id, i) => {
      const at = FIRST + i * STEP;
      tl.to(s, { [id]: 1, duration: 0.9 }, at).to(s, { [`${id}:label`]: 1, duration: 0.3, ease: "none" }, at + 0.4);
    });
    tl.to(s, { ...Object.fromEntries(order.map((id) => [`${id}:label`, 0])), duration: 0.3, ease: "none" }, closeAt);
    tl.to(s, { ...Object.fromEntries(order.map((id) => [id, 0])), duration: 1.1 }, closeAt + 0.1);
    // The side panels return. The doors stay as an outline so the flow can be seen.
    tl.to(s, { panels: 0, duration: 0.7 }, closeAt + 1);
    tl.to(s, { flow: 1, duration: 0.6 }, closeAt + 1.3);
    tl.to(s, { time: 1, duration: 1.3 }, closeAt + 1.9);

    return () => {
      resize.disconnect();
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [section, pin, order, closeAt]);

  const onPoints = (points: ScreenPoints) => {
    const s = state.current;
    const open = (s.doors ?? 0) > 0.05 && order.some((id) => (s[id] ?? 0) > 0.35 || (s.panels ?? 0) > 0.5);
    view.current = sequenceView(unit, open, layout.current);
    // Face the open doors at the end, so the running loops can be seen.
    if ((s.flow ?? 0) > 0) view.current = { ...view.current, azimuth: 0.2 };
    drive.current.spread = sequenceSpread(layout.current);
    drive.current.flow = s.flow ?? 0;
    const newest = order.findLast((id) => (s[`${id}:label`] ?? 0) > 0.5);
    pin.current?.setAttribute("data-phase", (s.flow ?? 0) > 0.4 ? "running" : newest ? "open" : (s.doors ?? 0) > 0.5 ? "opening" : "closed");

    for (const l of labels.current) {
      const p = points.get(l.id);
      if (!p) continue;
      const shown = s[`${l.id}:label`] ?? 0;
      const opacity = layout.current === "wide" ? shown : l.id === newest ? shown : 0;
      l.item.style.opacity = String(opacity);
      l.line.style.opacity = String(opacity);
      l.dot.style.opacity = String(opacity);
      if (opacity === 0) continue;
      l.dot.setAttribute("x", String(p.x - 4));
      l.dot.setAttribute("y", String(p.y - 4));
      let route: string;
      if (layout.current === "wide") {
        const fromRight = l.left > p.x;
        const start = fromRight ? l.left - 14 : l.right + 14;
        const run = Math.min(Math.abs(p.x - start) * 0.45, 90) * (fromRight ? -1 : 1);
        route = `${start},${l.middle} ${start + run},${l.middle} ${p.x},${p.y}`;
      } else {
        const x = l.left + 24;
        route = `${x},${l.top - 10} ${x},${l.top - 34} ${p.x},${p.y}`;
      }
      l.line.setAttribute("points", route);
    }
  };

  return <ProductScene model={unit} active={active} onReady={onReady} onFail={onFail} view={view} turn={turn} drive={drive} onPoints={onPoints} sway={0.06} />;
}
