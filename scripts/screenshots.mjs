/** Captures the main pages at 375, 768, 1440 and 1920 px into qa/screens. Start the site first. */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const only = process.argv.slice(2).map(Number);
const sizes = [[375, 812], [768, 1024], [1440, 900], [1920, 1080]].filter(([w]) => !only.length || only.includes(w));
const home = ["top", "[aria-labelledby=figures-title]", "[aria-labelledby=focus-title]", "seq:0.68", "seq:1", "#strengths", "[aria-labelledby=co-title]", "[aria-labelledby=families-title]", "[aria-labelledby=family-advanced-cooling]", "[aria-labelledby=trusted-title]", "[aria-labelledby=about-title]", "[aria-labelledby=news-title]", "[aria-labelledby=review-title]"];
const pages = [
  { name: "products", path: "/products?compare=dry-cooler,power-module" },
  { name: "cdu", path: "/products/coolant-distribution-unit" },
  { name: "capability", path: "/capabilities/testing-and-validation" },
  { name: "technology", path: "/technology" },
  { name: "about", path: "/about" },
  { name: "review", path: "/design-review?product=dry-cooler" },
  { name: "missing", path: "/nope" },
];
await mkdir("qa/screens", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const jobs = sizes.flatMap(([w, h]) => [{ w, h, home: true }, { w, h }]);
async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { w, h } = job;
    const touch = w < 1000;
    const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const page = await context.newPage();
    page.setDefaultTimeout(90_000);
    if (job.home) {
      await page.goto(base);
      await page.waitForTimeout(800);
      if (touch) await page.touchscreen.tap(5, h - 5);
      for (const [i, stop] of home.entries()) {
        await page.evaluate((s) => {
          if (s === "top") return scrollTo(0, 0);
          if (!s.startsWith("seq:")) return document.querySelector(s).scrollIntoView();
          const el = document.querySelector(".sequence");
          scrollTo(0, el.offsetTop + (el.offsetHeight - innerHeight) * Number(s.slice(4)));
        }, stop);
        await page.waitForTimeout([0, 3, 4, 7, 8].includes(i) ? 3000 : 500);
        await page.screenshot({ path: `qa/screens/${w}-home-${i}.png` });
      }
    } else {
      for (const p of pages) {
        await page.goto(base + p.path);
        await page.waitForTimeout(500);
        // Walk down the page so lazy images load before the full capture.
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
        await page.waitForTimeout(["cdu", "technology"].includes(p.name) ? 2500 : 500);
        await page.screenshot({ path: `qa/screens/${w}-${p.name}.png`, fullPage: true });
      }
    }
    await context.close();
  }
}
// Two at a time. Four runs a laptop with 8 GB out of memory.
await Promise.all([worker(), worker()]);
await browser.close();
