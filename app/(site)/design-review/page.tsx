import type { Metadata } from "next";
import { ReviewForm } from "@/components/form/review-form";
import { products } from "@/lib/cms";
import { projectTypes, type Lead } from "@/lib/lead";

export const metadata: Metadata = {
  title: "Request a design review",
  description: "Share your IT load, rack density, site region and timeline in four short steps.",
  alternates: { canonical: "/design-review" },
};

export default async function DesignReviewPage({ searchParams }: PageProps<"/design-review">) {
  const [all, q] = await Promise.all([products.list(), searchParams]);
  const product = all.find((p) => p.slug === q.product)?.slug ?? "";
  const projectType = typeof q.project === "string" && Object.hasOwn(projectTypes, q.project) ? (q.project as Lead["projectType"]) : undefined;
  return (
    <div className="pt-(--size-header)">
      <div className="sheet grid-12 gap-y-12 pt-[clamp(2.5rem,5vw,5rem)] pb-(--space-section)">
        <div className="col-span-12 lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h1 className="type-head text-[clamp(2.125rem,1.3rem+2.6vw,3.75rem)] leading-none">Request a design review</h1>
            <p className="mt-5 max-w-[46ch] text-lead">Tell us the load, the site and the date. These answers decide which system fits.</p>
            <h2 className="mt-10 font-semibold">Useful to have at hand</h2>
            <ul className="mt-3 max-w-[46ch] border-b border-line">
              {["Total IT load and highest rack density", "Site region and available utilities", "Date the site must be running"].map((t) => <li key={t} className="border-t border-line py-3">{t}</li>)}
            </ul>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <ReviewForm products={all.map(({ slug, name }) => ({ slug, name }))} product={product} projectType={projectType} />
        </div>
      </div>
    </div>
  );
}
