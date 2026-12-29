/**
 * Renders every fallback image from the real 3D models, so stills and live
 * scenes always match. Start the site with RENDER_BENCH=1, then:
 *   npm run stills                 all stills
 *   npm run stills -- cdu dry      only names containing one of these words
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const only = process.argv.slice(2);
const products = ["modular-data-hall", "power-module", "coolant-distribution-unit", "row-cooling-unit", "rear-door-heat-exchanger", "dry-cooler"];
const focus = ["overview", "data-hall", "power", "liquid-cooling", "heat-rejection"];

const jobs = [
  ...focus.flatMap((f) => [
    { name: `plant-${f}-wide`, q: `scene=plant&state=${f}&layout=wide`, w: 1920, h: 1080 },
    { name: `plant-${f}-tall`, q: `scene=plant&state=${f}&layout=tall`, w: 780, h: 1560 },
  ]),
  ...focus.flatMap((f) => [
    { name: `hero-${f}-wide`, q: `scene=plant&state=${f}&layout=wide&set=hero`, w: 1920, h: 760 },
    { name: `hero-${f}-tall`, q: `scene=plant&state=${f}&layout=tall&set=hero`, w: 900, h: 1100 },
  ]),
  ...["closed", "exploded"].flatMap((s) => [
    { name: `sequence-${s}-wide`, q: `scene=coolant-distribution-unit&state=${s}&layout=wide`, w: 1920, h: 1080 },
    { name: `sequence-${s}-tall`, q: `scene=coolant-distribution-unit&state=${s}&layout=tall`, w: 780, h: 1560 },
  ]),
  ...products.flatMap((p) => ["closed", "exploded"].map((s) => ({ name: `${p}-${s}`, q: `scene=${p}&state=${s}`, w: 1200, h: 900 }))),
].filter((j) => !only.length || only.some((o) => j.name.includes(o)));

await mkdir("public/stills", { recursive: true });
const manifestPath = "lib/stills.json";
const manifest = JSON.parse(await readFile(manifestPath, "utf8").catch(() => "{}"));

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const queue = [...jobs];
async function worker() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const page = await browser.newPage({ viewport: { width: job.w, height: job.h } });
    page.on("pageerror", (e) => console.error(job.name, e.message));
    await page.goto(`${base}/render?${job.q}`);
    await page.waitForFunction(() => window.__still?.ready, null, { timeout: 45_000 });
    const png = await page.screenshot({ omitBackground: true });
    await sharp(png).webp({ quality: 88, alphaQuality: 90 }).toFile(`public/stills/${job.name}.webp`);
    const anchors = await page.evaluate(() => window.__still.anchors);
    manifest[job.name] = { width: job.w, height: job.h, anchors };
    await page.close();
    console.log(job.name);
  }
}
await Promise.all([worker(), worker()]); // Two at a time keeps small laptops responsive.
if (!only.length || only.includes("og")) {
  const data = async (path, type) => `data:${type};base64,${(await readFile(path)).toString("base64")}`;
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
    @font-face{font-family:A;src:url(${await data("app/fonts/inter-var.woff2", "font/woff2")});font-weight:100 900}
    body{margin:0;background:linear-gradient(#123674,#0d0a35 85%);color:#fff;font-family:A;font-weight:480;letter-spacing:-.042em;overflow:hidden}
    img{position:absolute;left:-130px;top:-35px;width:1330px} p{position:absolute;margin:0;left:56px}
  </style><img src="${await data("public/stills/plant-overview-wide.webp", "image/webp")}"><p style="top:52px;font-size:30px">ALPHES</p><p style="top:112px;font-size:58px;line-height:1">Data center capacity,<br><span style="color:#86b9ff">built in modules.</span></p>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await sharp(await page.screenshot()).jpeg({ quality: 86 }).toFile("public/og.jpg");
}
await browser.close();
await writeFile(manifestPath, `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))), null, 1)}\n`);
