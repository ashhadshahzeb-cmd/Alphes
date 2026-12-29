/** Required on every table or list that shows assumed product values. */
export function SampleTag({ children = "Sample data", onInk = false }: { children?: string; onInk?: boolean }) {
  return <span className={`inline-block shrink-0 rounded-full border px-3 py-0.5 text-note font-medium whitespace-nowrap ${onInk ? "border-mist text-panel" : "border-ink/60 text-ink"}`}>{children}</span>;
}

export function DraftTag({ children = "Draft, for ALPHES to confirm", onInk = false }: { children?: string; onInk?: boolean }) {
  return <span className={`inline-block rounded-full border border-dashed px-3 py-0.5 text-note font-medium ${onInk ? "border-mist text-panel" : "border-ink/70 text-ink"}`}>{children}</span>;
}
