import { notFound } from "next/navigation";
import { RenderBench } from "@/three/RenderBench";

export const dynamic = "force-dynamic";

/** Used by scripts/render-stills.mjs only. Returns 404 unless RENDER_BENCH=1 is set on the server. */
export default async function RenderPage({ searchParams }: PageProps<"/render">) {
  if (process.env.RENDER_BENCH !== "1") notFound();
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  return <RenderBench scene={one(q.scene)} state={one(q.state)} layout={one(q.layout)} set={one(q.set)} />;
}
