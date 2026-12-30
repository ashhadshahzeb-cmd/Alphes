import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "btn relative isolate inline-flex min-h-12 items-center overflow-clip rounded-button border px-5 py-2.5 text-left text-[1.0625rem] sm:px-6 sm:text-body font-semibold leading-tight disabled:opacity-60";
const looks = {
  solid: "btn-solid",
  outline: "btn-outline",
  "outline-on-ink": "btn-outline-on-ink",
} as const;
export type Look = keyof typeof looks;

export function ButtonLink({ look = "solid", className = "", children, ...props }: ComponentProps<typeof Link> & { look?: Look }) {
  return <Link {...props} className={`${base} btn-go ${looks[look]} ${className}`}>{children}</Link>;
}
/** `go` marks a button that moves on to the next step. It gets the dot. */
export function Button({ look = "solid", className = "", type = "button", go = type === "submit", ...props }: ComponentProps<"button"> & { look?: Look; go?: boolean }) {
  return <button type={type} {...props} className={`${base} ${go ? "btn-go" : "justify-center"} ${looks[look]} ${className}`} />;
}

/** Small controls beside a 3D view. */
export const control = {
  light: "rounded-button border border-ink/30 bg-panel text-ink transition-colors hover:border-ink hover:bg-ink hover:text-panel",
  ink: "rounded-button border border-mist/60 text-panel transition-colors hover:border-panel hover:bg-panel hover:text-ink",
  /** For controls that sit on top of a moving model. */
  float: "rounded-button bg-ink text-panel ring-1 ring-ink-line transition-colors hover:bg-panel hover:text-ink",
} as const;
