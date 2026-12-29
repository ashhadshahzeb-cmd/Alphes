/** Mobile Lighthouse on the production build. Start the site first. One page at a time, so scores are fair. */
import { mkdir, writeFile } from "node:fs/promises";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ["/", "/products", "/products/coolant-distribution-unit", "/design-review"];
await mkdir("qa/lighthouse", { recursive: true });
const chrome = await launch({ chromeFlags: ["--headless=new"] });
for (const path of paths) {
  let lhr;
  // Chrome sometimes loses the timing trace. That gives a performance score of 0, which is not a result, so measure again.
  for (let attempt = 0; attempt < 5 && (!lhr || lhr.runtimeError); attempt++) ({ lhr } = await lighthouse(base + path, { port: chrome.port, output: "json", logLevel: "error" }));
  if (lhr.runtimeError) { console.log(path, "not measured:", lhr.runtimeError.code); continue; }
  await writeFile(`qa/lighthouse/${path.replaceAll("/", "_")}.json`, JSON.stringify(lhr));
  const score = (id) => Math.round(lhr.categories[id].score * 100);
  const value = (id) => lhr.audits[id].displayValue;
  console.log(path, { performance: score("performance"), accessibility: score("accessibility"), bestPractices: score("best-practices"), seo: score("seo"), LCP: value("largest-contentful-paint"), CLS: value("cumulative-layout-shift"), TBT: value("total-blocking-time"), kB: Math.round(lhr.audits["total-byte-weight"].numericValue / 1024) });
  const failed = Object.values(lhr.audits).filter((a) => a.score === 0 && ["binary"].includes(a.scoreDisplayMode));
  console.log("  failed:", failed.map((a) => a.id).join(", ") || "none");
}
try { await chrome.kill(); } catch { /* Windows can hold the temp profile open. The run is already saved. */ }
