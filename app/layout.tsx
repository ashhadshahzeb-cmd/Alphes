import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { UnitsProvider } from "@/components/ui/units";
import { site } from "@/lib/site";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-var.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
});
const sourceCode = localFont({
  src: "./fonts/source-code-pro-var.woff2",
  variable: "--font-source-code",
  weight: "200 900",
  display: "swap",
  preload: false,
  // The fallbacks in tokens.css share its 0.6em character width, so the swap moves nothing.
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "ALPHES | Modular data centers and cooling systems", template: "%s | ALPHES" },
  description: site.description,
  robots: site.indexable ? undefined : { index: false, follow: false },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Cutaway model of a modular data center" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0d0a35", width: "device-width", initialScale: 1 };

/** Runs before first paint. ?render=static forces the labelled stills, ?render=3d forces the live models. */
const renderSwitch = `try{var q=new URLSearchParams(location.search).get("render");if(q)sessionStorage.setItem("render",q);var r=sessionStorage.getItem("render");if(r==="static"||r==="3d")document.documentElement.dataset.render=r}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sourceCode.variable}`} suppressHydrationWarning>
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
