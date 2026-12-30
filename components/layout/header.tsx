"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { menu, pages } from "@/lib/nav";
import { ButtonLink } from "../ui/button";
import { Still } from "../ui/still";

const item =
  "relative flex h-full items-center gap-2 px-2.5 text-[1rem] font-semibold whitespace-nowrap transition-colors after:absolute after:inset-x-2.5 xl:after:inset-x-5 after:bottom-0 after:h-1 after:origin-left after:scale-x-0 after:bg-action after:transition-transform after:duration-300 after:ease-settle hover:text-action hover:after:scale-x-100 focus-visible:-outline-offset-4 aria-expanded:text-action aria-expanded:after:scale-x-100 aria-[current]:after:scale-x-100 xl:px-5 xl:text-body";

/** One white bar in line with the page. A panel of picture cards opens below it. */
export function Header() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      document.getElementById(`menu-${open}`)?.focus();
    };
    const outside = (e: Event) => !bar.current?.contains(e.target as Node) && setOpen(null);
    addEventListener("keydown", key);
    addEventListener("pointerdown", outside);
    addEventListener("focusin", outside);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", outside);
      removeEventListener("focusin", outside);
    };
  }, [open]);

  const shut = () => setOpen(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <header ref={bar} onPointerLeave={(e) => e.pointerType === "mouse" && shut()} className="fixed inset-x-0 top-0 z-40 h-(--size-header) border-b border-line bg-panel text-ink">
        <div className="sheet flex h-full items-center justify-between gap-6">
          <Link href="/" onClick={shut} className="type-head flex min-h-11 items-center text-[2rem] leading-none tracking-[0.01em]">ALPHES</Link>
          <nav aria-label="Main" className="hidden h-full items-center lg:flex">
            {menu.map((group) => (
              <div key={group.label} className="h-full" onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(group.label)}>
                <button type="button" id={`menu-${group.label}`} aria-expanded={open === group.label} aria-controls={`panel-${group.label}`} aria-current={path.startsWith(`/${group.label.toLowerCase()}`) || undefined} onClick={(e) => setOpen(open === group.label && e.detail === 0 ? null : group.label)} className={item}>
                  {group.label}
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={`transition-transform duration-300 ${open === group.label ? "rotate-180" : ""}`}><path d="m1 1 4 4 4-4" /></svg>
                </button>
                <div id={`panel-${group.label}`} hidden={open !== group.label} className="menu-panel absolute inset-x-0 top-full border-y border-line bg-panel">
                  <ul className="sheet grid auto-cols-fr grid-flow-col gap-4 py-6">
                    {group.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={shut} className="group/c block h-full rounded-edge">
                          <span className="block rounded-edge bg-steel transition-colors duration-300 group-hover/c:bg-accent"><Still name={l.still} alt="" sizes="22rem" className="h-40 w-full object-contain p-3 xl:h-48" /></span>
                          <span className="type-title mt-3 block text-[1.25rem] leading-tight group-hover/c:text-action">{l.label}</span>
                          <span className="mt-1 block text-note text-muted">{l.text}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
            {pages.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined} onClick={shut} onPointerEnter={shut} className={item}>{l.label}</Link>)}
            <ButtonLink href="/design-review" onClick={shut} onPointerEnter={shut} className="ml-2.5 whitespace-nowrap max-xl:text-[1rem] xl:ml-5">Request a design review</ButtonLink>
          </nav>
          <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="flex min-h-11 items-center gap-3 font-semibold lg:hidden">
            Menu
            <svg width="22" height="12" viewBox="0 0 22 12" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M0 1h22M0 11h22" /></svg>
          </button>
        </div>
      </header>
      <dialog ref={dialog} aria-label="Menu" className="on-ink m-0 h-dvh max-h-none w-full max-w-none bg-deep text-panel">
        <div className="flex min-h-full flex-col pb-10">
          <div className="border-b border-ink-line"><div className="sheet flex h-(--size-header) items-center justify-between">
            <span className="type-head text-[2rem] leading-none tracking-[0.01em]">ALPHES</span>
            <button type="button" onClick={close} className="flex min-h-11 items-center gap-3 font-semibold">
              Close
              <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m1 1 14 14M15 1 1 15" /></svg>
            </button>
          </div></div>
          <nav aria-label="Mobile" className="sheet grid flex-1 content-start gap-x-12 pt-4 sm:grid-cols-2">
            {menu.map((group) => (
              <div key={group.label} className="border-b border-ink-line py-5">
                <h2 className="text-mist">{group.label}</h2>
                <ul className="mt-1">
                  {group.links.map((l) => <li key={l.href}><Link href={l.href} onClick={close} className="type-head flex min-h-12 items-center text-[1.75rem] leading-none">{l.label}</Link></li>)}
                </ul>
              </div>
            ))}
            {pages.map((l) => <Link key={l.href} href={l.href} onClick={close} className="type-head flex min-h-16 items-center border-b border-ink-line text-[1.75rem] leading-none">{l.label}</Link>)}
            <ButtonLink href="/design-review" onClick={close} className="mt-6 sm:col-span-2">Request a design review</ButtonLink>
          </nav>
        </div>
      </dialog>
    </>
  );
}
