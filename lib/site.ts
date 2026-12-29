// Vercel supplies its own production address, so a deploy needs no settings.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = {
  name: "ALPHES",
  url: (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, ""),
  description: "ALPHES designs and delivers modular data centers and the cooling systems that run them.",
  /** Stays false until launch. Drives the robots meta tag, robots.txt and the X-Robots-Tag header. */
  indexable: process.env.SITE_INDEXABLE === "true",
} as const;
