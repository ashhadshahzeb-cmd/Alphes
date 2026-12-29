import type { Metadata } from "next";
import { Shell } from "@/components/layout/shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** A loop with one open valve: supply reaches the break and stops. */
export default function NotFound() {
  return (
    <Shell>
      <div className="on-ink relative overflow-clip bg-deep pt-(--size-header) text-panel">
        <div className="sheet grid min-h-[calc(100svh-var(--size-header))] content-center py-20">
          <h1 className="type-head max-w-[12ch] text-display">This line is not connected.</h1>
          <p className="mt-6 max-w-[46ch] text-lead text-mist">The page you asked for does not exist or has moved. Error 404.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <ButtonLink href="/products">View products</ButtonLink>
            <ButtonLink href="/" look="outline-on-ink">Go to the homepage</ButtonLink>
          </div>
          <svg viewBox="0 0 1200 90" className="mt-16 w-full" fill="none" aria-hidden="true">
            <path d="M0 45H500" stroke="var(--color-supply)" strokeWidth="14" />
            <path d="M700 45H1200" stroke="var(--color-ink-line)" strokeWidth="14" />
            <path d="M500 12v66M516 12v66M684 12v66M700 12v66" stroke="var(--color-mist)" strokeWidth="6" />
            <path d="M530 45H670" stroke="var(--color-mist)" strokeWidth="1.5" strokeDasharray="8 8" />
          </svg>
        </div>
      </div>
    </Shell>
  );
}
