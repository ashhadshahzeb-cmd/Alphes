import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { allPaths, noSidewaysScroll, paths, watchErrors, widths } from "./helpers";

test("main navigation reaches each page", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  const visit = async (group: string | null, link: string, url: string, title: string) => {
    if (group) await nav.getByRole("button", { name: group }).press("Enter");
    await nav.getByRole("link", { name: link }).first().click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  };
  await visit("Products", "Advanced Cooling", "/products?category=advanced-cooling", "Products");
  await expect(page.getByRole("status")).toHaveText("4 products");
  await visit("Products", "Modular Data Centers", "/products?category=modular-data-centers", "Products");
  await expect(page.getByRole("status")).toHaveText("2 products");
  await visit("Capabilities", "Manufacturing", "/capabilities/manufacturing", "Manufacturing");
  await visit(null, "Technology", "/technology", "How liquid cooling works");
  await visit(null, "About", "/about", "The people behind the hall and its cooling");
  await visit(null, "Request a design review", "/design-review", "Request a design review");
});

test("menu panels work with a mouse and close with Escape", async ({ page }) => {
  await page.goto("/about");
  const button = page.getByRole("button", { name: "Capabilities" });
  await button.hover();
  await button.click();
  const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Design Engineering/ });
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(button).toBeFocused();
});

test("homepage sections follow the agreed order", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main h1, main h2:visible")).toHaveText([
    "Data center capacity, built in modules.", "ALPHES in five figures", "Two things, done together: the hall and its cooling.", "Inside the cooling unit", "Strengths",
    "Co-innovation", "Product families", "Trusted by", "About ALPHES", "Latest news", "Start with your load and your site",
  ]);
});

test("loop diagram explains each station", async ({ page }) => {
  await page.goto("/technology");
  await page.getByRole("button", { name: "Dry cooler" }).click();
  await expect(page.getByRole("heading", { level: 3, name: "Dry cooler" })).toBeVisible();
  await page.getByRole("button", { name: "Pause motion" }).first().click();
  await expect(page.getByRole("button", { name: "Start motion" }).first()).toBeVisible();
});

test("mobile menu opens, closes with Escape and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Menu", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Testing and Validation" }).click();
  await expect(page).toHaveURL("/capabilities/testing-and-validation");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("every internal link resolves", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of allPaths) {
    await page.goto(path);
    const hrefs = await page.locator("a[href]").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
    for (const h of hrefs) seen.add(h.startsWith("#") ? path + h : h);
  }
  for (const href of seen) {
    const [url, hash] = href.split("#");
    const response = await request.get(url || "/");
    expect(response.status(), href).toBe(200);
    if (hash) expect(await response.text(), href).toContain(`id="${hash}"`);
  }
});

test("unknown pages show the custom 404", async ({ page }) => {
  for (const path of ["/nope", "/products/nope", "/capabilities/nope", "/render"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This line is not connected.");
  }
});

test("security headers and noindex are set", async ({ request }) => {
  const response = await request.get("/");
  const h = response.headers();
  expect(h["x-robots-tag"]).toBe("noindex, nofollow");
  expect(h["content-security-policy"]).toContain("default-src 'self'");
  expect(h["content-security-policy"]).not.toContain("unsafe-eval");
  expect(h["x-powered-by"]).toBeUndefined();
  expect(await response.text()).toMatch(/<meta name="robots" content="noindex, nofollow"/);
});

test("copy follows the honesty and style rules", async ({ request }) => {
  for (const path of allPaths) {
    const html = (await (await request.get(path)).text()).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    expect(html, path).not.toMatch(/\u2014|cutting-edge|next-generation|revolutionary|seamless|world-class|industry-leading/i);
    // Nothing may come over from the reference site: names, models, figures or slogans.
    expect(html, path).not.toMatch(/coolit|ecolab|\bCHx|\bAHx|omni|liquid ?lab|nvidia|supermicro|gigabyte|world leader|trusted by the best|300\+|million|calgary/i);
    expect(html, path).toContain("Concept demo");
    if (path.startsWith("/products")) expect(html, path).toContain("Sample data");
    if (path === "/") expect(html, path).toContain("Sample figures, for ALPHES to confirm");
    if (path === "/about") for (const tag of ["Sample content to confirm", "Sample history", "Sample roles", "Sample locations"]) expect(html, path).toContain(tag);
  }
});

for (const path of [...paths, "/nope"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(1500);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
  });
}

for (const [width, height] of [...widths, [1024, 700]] as const) {
  test(`no sideways scroll or console errors at ${width}px`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width, height });
    for (const path of [...paths, "/products?compare=dry-cooler,power-module"]) {
      await page.goto(path);
      await page.waitForTimeout(600);
      await noSidewaysScroll(page);
    }
    expect(errors).toEqual([]);
  });
}

test("company timeline switches year by mouse and keyboard", async ({ page }) => {
  await page.goto("/about");
  const line = page.locator("[data-timeline]");
  await expect(line.getByRole("heading", { level: 3 })).toHaveText(["A workshop for cooling skids"]);
  await line.getByRole("button", { name: "2020" }).click();
  await expect(line.getByRole("heading", { level: 3, name: "The first modular hall" })).toBeVisible();
  await expect(line.getByRole("heading", { level: 3, name: "A workshop for cooling skids" })).toBeHidden();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(line.getByRole("heading", { level: 3, name: "A test bay under one roof" })).toBeVisible();
});
