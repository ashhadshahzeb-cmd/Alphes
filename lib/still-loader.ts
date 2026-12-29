import stills from "./stills.json";

/** Points next/image at the sizes made by scripts/size-stills.mjs. The original is used above its own width. */
export default function stillLoader({ src, width }: { src: string; width: number }) {
  const name = /^\/stills\/(.+)\.webp$/.exec(src)?.[1];
  const full = name ? (stills as Record<string, { width: number }>)[name]?.width : undefined;
  return name && full && width < full ? `/stills/sized/${name}-${width}.webp` : src;
}
