/** Hatched area for a fact only ALPHES can supply. */
export function Pending({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`hatch flex items-end rounded-panel border border-dashed border-muted p-4 lg:p-5 ${className}`}>
      <p className="rounded-edge bg-panel px-4 py-1.5 text-note font-medium">{label}: to be supplied by ALPHES</p>
    </div>
  );
}
