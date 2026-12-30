import type { ReactNode } from "react";
import { Still } from "./still";

/** The closing request on inner pages: one line, one button and the equipment it is about, on mint. */
export function CallBand({ id, title, text, still, children }: { id: string; title: string; text?: string; still: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative mx-auto grid max-w-[calc(var(--container-sheet)-1.5rem)] items-center gap-x-8 gap-y-6 overflow-clip rounded-panel bg-accent p-6 pt-10 text-ink sm:grid-cols-[1.2fr_1fr] sm:p-10 lg:px-14 lg:py-12">
        <div>
          <h2 id={id} className="type-head max-w-[18ch] text-heading">{title}</h2>
          {text && <p className="mt-4 max-w-[44ch] text-lead">{text}</p>}
          <div className="mt-8">{children}</div>
        </div>
        <Still name={still} alt="" sizes="(min-width: 40rem) 40vw, 90vw" className="h-56 w-full object-contain sm:h-72 lg:h-88" />
      </div>
    </section>
  );
}
