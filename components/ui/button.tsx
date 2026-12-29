import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "group/b inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border px-6 py-3 text-center text-body font-medium leading-tight transition-colors duration-200 disabled:opacity-60";
const looks = {
  solid: "border-action bg-action text-panel hover:border-action-deep hover:bg-action-deep",
  outline: "border-ink text-ink hover:bg-ink hover:text-panel",
  "outline-on-ink": "border-mist text-panel hover:border-panel hover:bg-panel hover:text-ink",
} as const;
export type Look = keyof typeof looks;

export function ButtonLink({ look = "solid", className = "", children, ...props }: ComponentProps<typeof Link> & { look?: Look }) {
  return <Link {...props} className={`${base} ${looks[look]} ${className}`}>{children}<Arrow /></Link>;
}
export function Button({ look = "solid", className = "", type = "button", ...props }: ComponentProps<"button"> & { look?: Look }) {
  return <button type={type} {...props} className={`${base} ${looks[look]} ${className}`} />;
}
function Arrow() {
  return (
    <svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover/b:translate-x-1">
      <path d="M0 6h12M7.5 1.2 12.3 6l-4.8 4.8" />
    </svg>
  );
}

/** Small round controls beside a 3D view. */
export const control = {
  light: "rounded-full border border-ink/30 bg-panel text-ink transition-colors hover:border-ink hover:bg-ink hover:text-panel",
  ink: "rounded-full border border-mist/60 text-panel transition-colors hover:border-panel hover:bg-panel hover:text-ink",
  /** For controls that sit on top of a moving model. */
  float: "rounded-full bg-ink text-panel ring-1 ring-ink-line transition-colors hover:bg-panel hover:text-ink",
} as const;
