import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { UnitsProvider } from "@/components/ui/units";
import { site } from "@/lib/site";
import "./globals.css";

const sofia = localFont({
  src: "./fonts/sofia-sans-var.woff2",
  variable: "--font-sofia",
  weight: "1 1000",
  display: "swap",
  adjustFontFallback: "Arial",
  // Condensed letters look small. This sizes them to match the layout.
  declarations: [{ prop: "size-adjust", value: "128%" }],
});
const sofiaCondensed = localFont({
  src: "./fonts/sofia-sans-extra-condensed-var.woff2",
  variable: "--font-sofia-condensed",
  weight: "1 1000",
  display: "swap",
  adjustFontFallback: "Arial",
  // Condensed letters look small. This sizes them to match the layout.
  declarations: [{ prop: "size-adjust", value: "128%" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "ALPHES | Modular data centers and cooling systems", template: "%s | ALPHES" },
  description: site.description,
  robots: site.indexable ? undefined : { index: false, follow: false },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Cutaway model of a modular data center" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#1b4a3e", width: "device-width", initialScale: 1 };

/** Runs before first paint. ?render=static forces the labelled stills, ?render=3d forces the live models. */
const renderSwitch = `try{var q=new URLSearchParams(location.search).get("render");if(q)sessionStorage.setItem("render",q);var r=sessionStorage.getItem("render");if(r==="static"||r==="3d")document.documentElement.dataset.render=r}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sofia.variable} ${sofiaCondensed.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: renderSwitch }} />
        <noscript>
          <style>{".sequence{height:auto}.sequence-pin{display:none}.sequence-still{display:block}"}</style>
        </noscript>
      </head>
      <body>
        <UnitsProvider>{children}</UnitsProvider>
      </body>
    </html>
  );
}
