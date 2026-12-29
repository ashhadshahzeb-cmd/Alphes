import Image, { getImageProps } from "next/image";
import stills from "@/lib/stills.json";

type StillName = keyof typeof stills;
export type StillData = { width: number; height: number; anchors: Record<string, number[]> };
export const stillData = (name: string): StillData | undefined => (stills as Record<string, StillData>)[name];

/** One pre-rendered view of a 3D model. */
export function Still({ name, alt, sizes, className = "", priority = false }: { name: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  const data = stillData(name);
  if (!data) return null;
  return (
    <Image src={`/stills/${name}.webp`} alt={alt} width={data.width} height={data.height} sizes={sizes} className={className} {...(priority ? { loading: "eager", fetchPriority: "high" } : {})} />
  );
}

/** Wide and tall renders of the same scene. The browser downloads only the one it needs. */
export function StillPair({ name, alt, className = "", priority = false }: { name: string; alt: string; className?: string; priority?: boolean }) {
  const common = { alt, sizes: "100vw", ...(priority ? ({ loading: "eager", fetchPriority: "high" } as const) : {}) };
  const wide = getImageProps({ ...common, src: `/stills/${name}-wide.webp`, ...dims(`${name}-wide` as StillName) }).props;
  const { srcSet, ...tall } = getImageProps({ ...common, src: `/stills/${name}-tall.webp`, ...dims(`${name}-tall` as StillName) }).props;
  return (
    <picture>
      <source media="(min-width: 64rem)" srcSet={wide.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt and optimised sources come from getImageProps */}
      <img {...tall} srcSet={srcSet} className={className} />
    </picture>
  );
}
function dims(name: StillName) {
  const { width, height } = stillData(name) ?? { width: 1920, height: 1080 };
  return { width, height };
}
