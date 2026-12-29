import type { ComponentProps, ReactNode } from "react";

const box = "mt-1.5 w-full rounded-edge border border-ink bg-panel px-3 aria-invalid:border-2 aria-invalid:border-error";

export function ErrorText({ id, children }: { id: string; children?: string }) {
  return children ? <p id={id} className="mt-2 font-medium text-error">{children}</p> : null;
}
function Label({ htmlFor, children, optional }: { htmlFor: string; children: ReactNode; optional?: boolean }) {
  return <label htmlFor={htmlFor} className="block font-semibold">{children}{optional && <span className="font-normal text-muted"> (optional)</span>}</label>;
}
type Extra = { label: string; error?: string; hint?: string; optional?: boolean };
const describe = (name: string, error?: string, hint?: string) => [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;

export function TextField({ label, error, hint, optional, name = "", after, ...props }: ComponentProps<"input"> & Extra & { after?: ReactNode }) {
  return (
    <div>
      <Label htmlFor={name} optional={optional}>{label}</Label>
      {hint && <p id={`${name}-hint`} className="mt-0.5 text-muted">{hint}</p>}
      <div className="flex gap-3">
        <input id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={describe(name, error, hint)} aria-required={!optional} {...props} className={`min-h-12 ${box}`} />
        {after}
      </div>
      <ErrorText id={`${name}-error`}>{error}</ErrorText>
    </div>
  );
}
export function NotesField({ label, error, hint, optional, name = "", ...props }: ComponentProps<"textarea"> & Extra) {
  return (
    <div>
      <Label htmlFor={name} optional={optional}>{label}</Label>
      {hint && <p id={`${name}-hint`} className="mt-0.5 text-muted">{hint}</p>}
      <textarea id={name} name={name} rows={4} aria-invalid={Boolean(error)} aria-describedby={describe(name, error, hint)} {...props} className={`py-2.5 ${box}`} />
      <ErrorText id={`${name}-error`}>{error}</ErrorText>
    </div>
  );
}
export function SelectField({ label, error, hint, optional, name = "", children, ...props }: ComponentProps<"select"> & Extra) {
  return (
    <div>
      <Label htmlFor={name} optional={optional}>{label}</Label>
      {hint && <p id={`${name}-hint`} className="mt-0.5 text-muted">{hint}</p>}
      <select id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={describe(name, error, hint)} {...props} className={`min-h-12 ${box}`}>{children}</select>
      <ErrorText id={`${name}-error`}>{error}</ErrorText>
    </div>
  );
}
export function Choices({ legend, error, name, options, field }: { legend: string; error?: string; name: string; options: Readonly<Record<string, string>>; field: ComponentProps<"input"> }) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      <div className={`mt-2 overflow-clip rounded-edge border bg-panel ${error ? "border-error" : "border-ink/40"}`}>
        {Object.entries(options).map(([value, label]) => (
          <label key={value} className={`flex min-h-13 cursor-pointer items-center gap-3.5 not-last:border-b px-4 py-2.5 hover:bg-steel has-checked:bg-action/8 has-checked:font-medium ${error ? "border-error" : "border-line"}`}>
            <input type="radio" value={value} aria-describedby={error ? `${name}-error` : undefined} {...field} className="size-5 shrink-0 accent-ink" />
            {label}
          </label>
        ))}
      </div>
      <ErrorText id={`${name}-error`}>{error}</ErrorText>
    </fieldset>
  );
}
