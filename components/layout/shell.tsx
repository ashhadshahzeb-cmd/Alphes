import Link from "next/link";
import type { ReactNode } from "react";
import { menu, pages } from "@/lib/nav";
import { site } from "@/lib/site";
import { ButtonLink } from "../ui/button";
import { Header } from "./header";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-accent px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to main content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  const groups = [
    { title: "Products", links: menu[0].links },
    { title: "Capabilities", links: menu[1].links },
    { title: "Company", links: pages },
  ];
  return (
    <footer className="on-ink overflow-clip bg-ink text-panel">
      <div className="sheet pt-16 lg:pt-24">
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <p className="type-head max-w-[20ch] text-[clamp(1.625rem,1.1rem+2vw,2.75rem)] leading-[1.12]">{site.description}</p>
            <ButtonLink href="/design-review" className="mt-8">Request a design review</ButtonLink>
          </div>
          <nav aria-label="Footer" className="col-span-12 grid grid-cols-2 gap-x-(--space-column-gap) gap-y-10 sm:grid-cols-3 lg:col-span-7">
            {groups.map((group) => (
              <div key={group.title}>
                <h2 className="type-label text-sky">{group.title}</h2>
                <ul className="mt-3">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-block py-1.5 text-steel underline-offset-4 hover:underline">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-t border-ink-line pt-6 text-note text-mist lg:mt-20">
          <p>Contact details: to be supplied by ALPHES</p>
          <p>Concept demo. Product names, range and values are samples for ALPHES to confirm.</p>
        </div>
        <div aria-hidden="true" className="@container mt-10 select-none">
          <p className="footer-name type-head text-center text-[length:27.5cqw] leading-[0.86] tracking-[-0.055em]! whitespace-nowrap">ALPHES</p>
        </div>
      </div>
    </footer>
  );
}
