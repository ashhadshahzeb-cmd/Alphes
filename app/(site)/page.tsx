import type { Metadata } from "next";
import { CoInnovation } from "@/components/home/co-innovation";
import { CoolingSequence } from "@/components/home/cooling-sequence";
import { Families } from "@/components/home/families";
import { KeyFigures } from "@/components/home/figures";
import { Hero } from "@/components/home/hero";
import { AboutShort, Focus, News, ReviewCall, TrustedBy } from "@/components/home/sections";
import { Strengths } from "@/components/home/strengths";
import { products } from "@/lib/cms";
import { JsonLd, organizationJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const all = await products.list();
  const unit = await products.get("coolant-distribution-unit");
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <div className="relative">
        <Hero />
        <KeyFigures />
      </div>
      <Focus />
      {unit && <CoolingSequence parts={unit.components} />}
      <Strengths />
      <CoInnovation />
      <Families products={all.map(({ slug, name, category, purpose, keyFigures }) => ({ slug, name, category, purpose, keyFigures }))} />
      <TrustedBy />
      <AboutShort />
      <News />
      <ReviewCall />
    </>
  );
}
