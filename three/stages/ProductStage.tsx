"use client";
import { useEffect, useRef, type RefObject } from "react";
import type { Drive } from "../Model";
import { models } from "../models";
import type { ScreenPoints, View } from "../rig";
import { ProductScene } from "../scenes";
import { useDragToTurn, type Turn } from "../turn";
import { productAmount, productView } from "../views";

export type ProductStageProps = {
  slug: string;
  surface: RefObject<HTMLElement | null>;
  turn: RefObject<Turn>;
  exploded: boolean;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
  onPoints: (points: ScreenPoints, width: number, height: number) => void;
};

export default function ProductStage({ slug, exploded, surface, turn, ...rest }: ProductStageProps) {
  const model = models[slug];
  if (!model) throw new Error(`No 3D model for ${slug}`);
  const view = useRef<View>(productView(model, exploded));
  const drive = useRef<Drive>({ amount: productAmount(exploded ? 1 : 0), flow: 0.7, spread: 1, snap: false });
  useDragToTurn(surface, turn, true);
  useEffect(() => {
    view.current = productView(model, exploded);
    drive.current.amount = productAmount(exploded ? 1 : 0);
  }, [exploded, model]);
  return <ProductScene model={model} view={view} drive={drive} turn={turn} {...rest} />;
}
