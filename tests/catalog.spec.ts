import { expect, test } from "@playwright/test";
import { ready, slugs } from "./helpers";

test("filters update the list and the address, and a shared link restores them", async ({ page }) => {
  await page.goto("/products");
  await expect(page.getByRole("status")).toHaveText("6 products");
  const pick = (group: string, name: string) => page.getByRole("group", { name: group }).getByText(new RegExp(`^${name}`)).click();
  await pick("Category", "Advanced Cooling");
  await expect(page.getByRole("status")).toHaveText("4 products");
  await pick("Cooling type", "Liquid and air");
  await page.getByLabel("Capacity").selectOption("under-100");
  await expect(page.getByRole("status")).toHaveText("1 product");
  await expect(page).toHaveURL("/products?category=advanced-cooling&cooling=hybrid&capacity=under-100");
  await page.goto(page.url());
  await expect(page.getByRole("heading", { level: 2, name: "Rear Door Heat Exchanger" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("1 product");
});

test("cooling type filter works", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("group", { name: "Cooling type" }).getByText("Air", { exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("3 products");
});

test("a product opens up when its card has the mouse or the keyboard", async ({ page }) => {
  await page.goto("/products");
  const card = page.locator(".catalog-card").first();
  const inside = card.locator("img").nth(1);
  await expect(inside).toHaveCSS("opacity", "0");
  await card.hover();
  await expect(inside).toHaveCSS("opacity", "1");
  await page.mouse.move(0, 0);
  await expect(inside).toHaveCSS("opacity", "0");
  await card.getByRole("link").focus();
  await expect(inside).toHaveCSS("opacity", "1");
});

test("empty state offers a reset", async ({ page }) => {
  await page.goto("/products?category=modular-data-centers&capacity=under-100");
  await expect(page.getByRole("heading", { name: "No product matches these filters" })).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).last().click();
  await expect(page.getByRole("status")).toHaveText("6 products");
  await expect(page).toHaveURL("/products");
});

test("bad values in the address are ignored", async ({ page }) => {
  await page.goto("/products?category=__proto__&capacity=x&compare=nope,dry-cooler,dry-cooler");
  await expect(page.getByRole("status")).toHaveText("6 products");
  await expect(page.getByRole("region", { name: "Compare products" })).toContainText("Dry Cooler");
});

test("compares up to three products", async ({ page }) => {
  await page.goto("/products");
  for (const name of ["Dry Cooler", "Power Module", "Row Cooling Unit"]) await page.getByRole("checkbox", { name: `Compare ${name}` }).check();
  await expect(page.getByRole("checkbox", { name: /Compare Modular Data Hall$/ })).toBeDisabled();
  await expect(page).toHaveURL(/compare=dry-cooler,power-module,row-cooling-unit$/);
  await page.getByRole("button", { name: "Compare 3 side by side" }).click();
  const dialog = page.getByRole("dialog", { name: "Compare" });
  await expect(dialog.getByRole("columnheader")).toHaveCount(3);
  await expect(dialog.getByRole("row", { name: /^Weight, dry/ })).toContainText("3,400 kg");
  await expect(dialog.getByText("Sample data", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Close comparison" }).click();
  await expect(dialog).toBeHidden();
});

test("imperial units are remembered on the next page", async ({ page }) => {
  await page.goto("/products");
  await page.getByText("Imperial", { exact: true }).click();
  await page.getByRole("link", { name: "Dry Cooler", exact: true }).click();
  await expect(page.getByRole("row", { name: /^Weight, dry/ })).toContainText("7,496");
  await expect(page.getByRole("row", { name: /^Width/ })).toContainText("220.5");
  await expect(page.getByRole("row", { name: /^Operating temperature/ })).toContainText("-22 to 122");
});

for (const slug of slugs) {
  test(`product page works: ${slug}`, async ({ page }) => {
    await page.goto(`/products/${slug}`);
    await ready(page, "product");
    const markers = page.locator("[data-marker]");
    const count = await markers.count();
    expect(count).toBeGreaterThanOrEqual(4);
    // Markers must stay in the frame and off each other
    await page.waitForTimeout(1500);
    const frame = (await page.locator("[data-stage=product]").boundingBox())!;
    const boxes = await markers.evaluateAll((all) => all.map((b) => { const r = b.firstElementChild!.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
    boxes.forEach((a, i) => {
      expect(a.x).toBeGreaterThanOrEqual(frame.x);
      expect(a.y).toBeGreaterThanOrEqual(frame.y);
      expect(a.x + a.w).toBeLessThanOrEqual(frame.x + frame.width);
      expect(a.y + a.h).toBeLessThanOrEqual(frame.y + frame.height);
      for (const b of boxes.slice(i + 1)) expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, "markers overlap").toBe(false);
    });
    await expect(page.getByRole("region", { name: "Key figures" }).getByRole("term")).toHaveCount(4);
    await page.getByRole("button", { name: "Put it together" }).click();
    await expect(page.getByRole("button", { name: "Take it apart" })).toBeVisible();
    await expect(page.getByRole("table").getByText("Sample data")).toBeVisible();
    await page.getByRole("link", { name: /^Available on request/ }).first().click();
    await expect(page.getByLabel("Product of interest")).toHaveValue(slug);
  });
}

test("flow calculator uses the shown formula", async ({ page }) => {
  await page.goto("/products/coolant-distribution-unit");
  await page.getByLabel("Heat load, kW").fill("1000");
  // 1000 / (1.014 x 3.94 x 10) x 60 = 1501.8
  await expect(page.locator("output")).toHaveText("1,502 L/min");
  await page.getByLabel("Heat load, kW").fill("abc");
  await expect(page.getByText("Enter a load between 1 and 100,000 kW.")).toBeVisible();
});
