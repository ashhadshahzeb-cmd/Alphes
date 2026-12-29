"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { menu, pages } from "@/lib/nav";
import { ButtonLink } from "../ui/button";
import { Still } from "../ui/still";

const item = "type-label flex min-h-11 items-center gap-2 underline-offset-[0.5em] hover:underline";

export function Header() {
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
      <header
        ref={bar}
        onPointerLeave={(e) => e.pointerType === "mouse" && shut()}
        className="on-ink fixed inset-x-3 top-3 z-40 mx-auto h-15 max-w-[calc(var(--container-sheet)-1.5rem)] rounded-[1.125rem] bg-ink text-panel ring-1 ring-ink-line/70 sm:inset-x-5 lg:h-16"
      >
        <div className="flex h-full items-center justify-between gap-6 pr-3 pl-5 lg:pr-3 lg:pl-8">
          <Link href="/" onClick={shut} className="type-head flex min-h-11 items-center text-[1.5rem] leading-none">
            ALPHES
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {menu.map((group) => (
              <div key={group.label} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(group.label)}>
                <button type="button" id={`menu-${group.label}`} aria-expanded={open === group.label} aria-controls={`panel-${group.label}`} onClick={(e) => setOpen(open === group.label && e.detail === 0 ? null : group.label)} className={item}>
                  {group.label}
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={open === group.label ? "rotate-180" : ""}><path d="m1 1 4 4 4-4" /></svg>
                </button>
                <div id={`panel-${group.label}`} hidden={open !== group.label} className="absolute inset-x-0 top-full pt-2">
                  <div className="grid-12 rounded-panel bg-ink p-8 ring-1 ring-ink-line/70 xl:p-10">
                    <div className="col-span-4">
                      <p className="type-head text-heading">{group.label}</p>
                      <p className="mt-3 max-w-[34ch] text-mist">{group.text}</p>
                    </div>
                    <ul className="col-span-5 border-t border-ink-line">
                      {group.links.map((l) => (
                        <li key={l.href} className="border-b border-ink-line">
                          <Link href={l.href} onClick={shut} className="block rounded-edge px-3 py-3.5 hover:bg-ink-raised focus-visible:-outline-offset-2">
                            <span className="type-title block text-title">{l.label}</span>
                            <span className="block text-mist">{l.text}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="col-span-3 self-start rounded-[1.25rem] bg-linear-to-b from-panel to-line p-3">
                      <Still name={group.still} alt="" sizes="22rem" className="h-auto w-full" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {pages.map((l) => (
              <Link key={l.href} href={l.href} onClick={shut} onPointerEnter={shut} className={item}>{l.label}</Link>
            ))}
            <ButtonLink href="/design-review" onClick={shut} className="min-h-10! px-5! py-1.5! text-note!">
              Request a design review
            </ButtonLink>
          </nav>
          <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="type-label flex min-h-11 items-center px-3 lg:hidden">
            Menu
          </button>
        </div>
      </header>
      <dialog ref={dialog} aria-label="Menu" className="on-ink m-0 h-dvh max-h-none w-full max-w-none bg-deep text-panel">
        <div className="sheet flex min-h-full flex-col pb-10">
          <div className="flex h-(--size-header) shrink-0 items-center justify-between">
            <span className="type-head text-[1.5rem] leading-none">ALPHES</span>
            <button type="button" onClick={close} className="type-label flex min-h-11 items-center px-2">
              Close
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-4 grid flex-1 content-start gap-x-12 sm:grid-cols-2">
            {menu.map((group) => (
              <div key={group.label} className="border-t border-ink-line py-5">
                <h2 className="type-label text-sky">{group.label}</h2>
                <ul className="mt-1">
                  {group.links.map((l) => (
                    <li key={l.href}><Link href={l.href} onClick={close} className="type-title flex min-h-12 items-center text-title">{l.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            {pages.map((l) => (
              <Link key={l.href} href={l.href} onClick={close} className="type-title flex min-h-16 items-center border-t border-ink-line text-title">{l.label}</Link>
            ))}
            <ButtonLink href="/design-review" onClick={close} className="mt-4 sm:col-span-2">Request a design review</ButtonLink>
          </nav>
        </div>
      </dialog>
    </>
  );
}
