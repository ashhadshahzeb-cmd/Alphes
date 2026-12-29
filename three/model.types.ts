import type { Axis, Builder, Vec3 } from "./builder";

export type FanGroup = { readonly radius: number; readonly axis: Axis; readonly at: readonly Vec3[]; readonly speed?: number };
export type Instances = { readonly build: (b: Builder) => void; readonly at: readonly Vec3[]; readonly turn?: readonly number[] };

/**
 * A named part. When ALPHES supplies CAD, keep the id, anchor and explode
 * values and replace build() with the matching node from the GLB file.
 */
export type PartDef = {
  readonly id: string;
  /** Where a label's leader line lands, in model space. */
  readonly anchor: Vec3;
  /** Travel when the model is fully exploded. */
  readonly explode: Vec3;
  readonly build: (b: Builder) => void;
  readonly instances?: readonly Instances[];
  readonly fans?: FanGroup;
  /** How the part gets out of the way: move along explode, fade out, or shrink to its base. */
  readonly motion?: "move" | "fade" | "retract";
};

export type ModelDef = {
  readonly id: string;
  readonly parts: readonly PartDef[];
  readonly closed: Framing;
  readonly exploded: Framing;
  readonly azimuth: number;
  readonly polar: number;
};

/** What the camera must fit: a center point and the visible width and height around it. */
export type Framing = { readonly target: Vec3; readonly fit: readonly [number, number] };
