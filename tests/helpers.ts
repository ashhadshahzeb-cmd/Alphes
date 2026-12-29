import { expect, type Page } from "@playwright/test";

export const slugs = ["modular-data-hall", "power-module", "coolant-distribution-unit", "row-cooling-unit", "rear-door-heat-exchanger", "dry-cooler"];
export const capabilityPaths = ["design-engineering", "testing-and-validation", "manufacturing", "co-innovation"].map((s) => `/capabilities/${s}`);
export const paths = ["/", "/products", "/products/coolant-distribution-unit", "/capabilities/testing-and-validation", "/technology", "/about", "/design-review"];
export const allPaths = [...new Set([...paths, ...capabilityPaths, ...slugs.map((s) => `/products/${s}`)])];
export const widths = [[375, 812], [768, 1024], [1440, 900], [1920, 1080]] as const;

/** Collects anything the browser reports as an error. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

/** Scrolls to a 3D view, as a visitor would, and waits until it is drawing. Views further down the page load only when they are near. */
export async function ready(page: Page, stage: string) {
  const frame = page.locator(`[data-stage=${stage}]`);
  await frame.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(frame).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
}

export async function scrollSequence(page: Page, share: number) {
  await page.evaluate((s) => {
    const el = document.querySelector<HTMLElement>(".sequence")!;
    window.scrollTo(0, el.offsetTop + (el.offsetHeight - innerHeight) * s);
  }, share);
}

export const validLead = {
  projectType: "new-build", product: "coolant-distribution-unit", itLoad: "2.5", itLoadUnit: "MW", rackDensity: "80", region: "europe",
  timeline: "6-12", stage: "design", name: "Test Person", email: "test@example.com", company: "Example Co", role: "", notes: "",
};

export async function noSidewaysScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
}
