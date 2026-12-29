import { expect, test, type Page } from "@playwright/test";
import { ready, scrollSequence, watchErrors, widths } from "./helpers";


test("part picker works from the keyboard", async ({ page }) => {
  await page.goto("/technology");
  const tab = page.getByRole("tab", { name: "Data hall" });
  await tab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Power" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("Switchgear takes the site feed.");
  await page.keyboard.press("End");
  await expect(page.getByRole("tabpanel")).toContainText("Dry coolers move heat");
});

for (const [width, height] of [...widths, [1024, 700]] as const) {
  test(`cooling unit labels stay on screen and apart at ${width}px`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await scrollSequence(page, 0.02);
    await ready(page, "sequence");
    let shown = 0;
    for (const share of [0.28, 0.42, 0.55, 0.68]) {
      await scrollSequence(page, share);
      await page.waitForTimeout(1800);
      const boxes = await page.locator("[data-label], .sequence-pin h2, .sequence-pin a").evaluateAll((all) =>
        all.filter((el) => el.tagName !== "LI" || Number((el as HTMLElement).style.opacity) > 0.3)
          .map((el) => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return { id: el.getAttribute("data-label") ?? el.tagName, l: b.left, t: b.top, r: b.right, b: b.bottom }; }));
      shown = Math.max(shown, boxes.length - 2);
      boxes.forEach((a, i) => {
        expect(a.l >= 0 && a.r <= width && a.t >= 0 && a.b <= height, `${a.id} leaves the screen at ${share}`).toBe(true);
        for (const b of boxes.slice(i + 1)) expect(a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, `${a.id} overlaps ${b.id} at ${share}`).toBe(false);
      });
      const dots = await page.locator("[data-dot]").evaluateAll((all) => all.filter((d) => Number((d as SVGElement).style.opacity) > 0.3).map((d) => { const r = d.getBoundingClientRect(); return [r.left, r.top]; }));
      for (const [x, y] of dots) expect(x! >= 0 && x! <= width && y! >= 0 && y! <= height).toBe(true);
    }
    expect(shown).toBe(width >= 1024 ? 5 : 1);
    await scrollSequence(page, 1);
    await expect(page.locator(".sequence-pin")).toHaveAttribute("data-phase", "running");
    expect(errors).toEqual([]);
  });
}

test("the sequence can be skipped", async ({ page }) => {
  await page.goto("/");
  await scrollSequence(page, 0.1);
  await page.getByRole("link", { name: "Skip this sequence" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Strengths" })).toBeInViewport();
});

async function expectStills(page: Page) {
  await expect(page.locator(".sequence-pin")).toBeHidden();
  await expect(page.locator(".sequence-still").getByRole("heading", { name: "Heat exchanger" })).toBeVisible();
  await page.waitForTimeout(1200);
  await expect(page.locator("canvas")).toHaveCount(0);
}

test("reduced motion shows still, labelled views", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expectStills(page);
  await page.goto("/products/dry-cooler");
  await expect(page.locator("[data-marker]").first()).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await context.close();
});

test("without WebGL the site falls back to stills with no errors", async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto("/");
  await expectStills(page);
  await page.goto("/products/coolant-distribution-unit");
  await expect(page.locator("[data-marker]").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("?render=static forces stills for the whole visit", async ({ page }) => {
  await page.goto("/?render=static");
  await expectStills(page);
  await page.goto("/products/dry-cooler");
  await page.waitForTimeout(1200);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("a lost graphics context falls back to stills", async ({ page }) => {
  await page.goto("/products/dry-cooler");
  await ready(page, "product");
  await page.locator("canvas").evaluate((c) => (c as HTMLCanvasElement).getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("[data-marker]").first()).toBeVisible();
});

test("dragging turns the model", async ({ page }) => {
  await page.goto("/products/dry-cooler");
  await ready(page, "product");
  await page.waitForTimeout(800);
  const marker = page.locator("[data-marker=headers]");
  const before = (await marker.boundingBox())!;
  const frame = (await page.locator("[data-stage=product]").boundingBox())!;
  await page.mouse.move(frame.x + 420, frame.y + 60);
  await page.mouse.down();
  await page.mouse.move(frame.x + 160, frame.y + 60, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => Math.abs((await marker.boundingBox())!.x - before.x)).toBeGreaterThan(30);
});

for (const [path, stage] of [["/", "plant"], ["/products/coolant-distribution-unit", "product"]] as const) {
  test(`a vertical touch swipe on the ${stage} model scrolls the page`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto(path);
    const cdp = await context.newCDPSession(page);
    const frame = page.locator(`[data-stage=${stage}]`);
    // Real touch events. Chrome's synthesizeScrollGesture scrolls nothing in this setup, on any page.
    const swipe = async () => {
      const box = (await frame.boundingBox())!;
      const y = Math.min(700, box.y + box.height - 20);
      expect(y).toBeGreaterThan(box.y);
      const send = (type: "touchStart" | "touchMove" | "touchEnd", at?: number) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: 180, y: at }] });
      await send("touchStart", y);
      for (let i = 1; i <= 12; i++) {
        await send("touchMove", y - i * 15);
        await page.waitForTimeout(16);
      }
      await send("touchEnd");
    };
    await frame.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await swipe();
    await ready(page, stage);
    await page.waitForTimeout(600);
    const before = await page.evaluate(() => scrollY);
    await swipe();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 120);
    await context.close();
  });
}

for (const [name, path, stage] of [["plant", "/", "plant"], ["cooling unit", "/products/coolant-distribution-unit", "product"], ["data hall", "/products/modular-data-hall", "product"]] as const) {
  test(`${name} scene stays under 150 draw calls`, async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { draws: number };
      w.draws = 0;
      for (const m of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"] as const) {
        const original = WebGL2RenderingContext.prototype[m] as (...a: unknown[]) => void;
        (WebGL2RenderingContext.prototype as unknown as Record<string, unknown>)[m] = function (this: unknown, ...a: unknown[]) { w.draws++; return original.apply(this, a); };
      }
    });
    await page.goto(path);
    await ready(page, stage);
    await page.waitForTimeout(2000);
    const result = await page.evaluate(() => new Promise<{ perFrame: number; fps: number }>((done) => {
      const w = window as unknown as { draws: number };
      const from = w.draws, start = performance.now();
      let frames = 0;
      const tick = () => (++frames < 90 ? requestAnimationFrame(tick) : done({ perFrame: (w.draws - from) / frames, fps: (frames * 1000) / (performance.now() - start) }));
      requestAnimationFrame(tick);
    }));
    console.log(`${name}: ${result.perFrame.toFixed(0)} draw calls, ${result.fps.toFixed(0)} fps`);
    expect(result.perFrame).toBeLessThan(150);
  });
}

test("hero steps move through the site and link to products", async ({ page }) => {
  await page.goto("/");
  await ready(page, "plant");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const steps = page.getByRole("group", { name: "Follow the heat through the site" });
  await expect(steps.getByRole("button", { name: "Whole site" })).toHaveAttribute("aria-pressed", "true");
  for (const [step, product] of [["Power", "power-module"], ["Data hall", "modular-data-hall"], ["Liquid cooling", "coolant-distribution-unit"], ["Heat rejection", "dry-cooler"]] as const) {
    await steps.getByRole("button", { name: step }).click();
    await expect(page.getByRole("heading", { level: 2, name: step })).toBeVisible();
    await expect(page.locator(".hero-card a")).toHaveAttribute("href", `/products/${product}`);
  }
  await steps.getByRole("button", { name: "Next stop" }).click();
  await expect(steps.getByRole("button", { name: "Whole site" })).toHaveAttribute("aria-pressed", "true");
});

test("the five figures open in turn on scroll and stay where the visitor picks", async ({ page }) => {
  await page.goto("/");
  const open = page.locator('.deck-panel[data-open="true"]');
  await expect(open).toContainText("of capacity delivered");
  const shown = () => open.locator("[data-wheel]").evaluateAll((all) => all.map((w) => {
    const box = w.parentElement!.getBoundingClientRect();
    return [...w.children].find((c) => Math.abs(c.getBoundingClientRect().top - box.top) < 2)?.textContent ?? "?";
  }).join(""));
  expect(await shown()).toBe("00");
  await page.locator(".deck").evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: "instant" }));
  await expect(open).not.toContainText("of capacity delivered");
  await page.locator(".deck").getByRole("button", { name: "Products" }).focus();
  await page.keyboard.press("Enter");
  await expect(open).toContainText("in the range");
  await expect.poll(shown).toBe("6");
  await page.locator(".deck").getByRole("button", { name: "Capacity" }).click({ position: { x: 20, y: 90 } });
  await expect.poll(shown).toBe("24");
  await page.locator(".deck").getByRole("button", { name: "Products" }).click({ position: { x: 20, y: 90 } });
  await page.mouse.wheel(0, -200);
  await page.waitForTimeout(400);
  await expect(open).toContainText("in the range");
});

test("keyboard focus is never hidden behind the next section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator(".hero").getByRole("link", { name: "View cooling systems" }).focus();
  await page.evaluate(() => scrollTo({ top: 850, behavior: "instant" }));
  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => page.evaluate(() => {
    const r = document.activeElement!.getBoundingClientRect();
    return document.activeElement!.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  })).toBe(true);
});

test("product families switch product and link to its page", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  const cooling = page.getByRole("article", { name: "Advanced Cooling" });
  await cooling.scrollIntoViewIfNeeded();
  for (const [name, slug] of [["Dry Cooler", "dry-cooler"], ["Row Cooling Unit", "row-cooling-unit"]] as const) {
    await cooling.getByRole("button", { name, exact: true }).click();
    await expect(cooling.getByRole("link", { name: `See the ${name}` })).toHaveAttribute("href", `/products/${slug}`);
    await expect(cooling.getByRole("button", { name: new RegExp(`Put it together ?: ${name}`) })).toBeVisible();
    await page.waitForTimeout(1200);
    await expect(cooling.locator("canvas")).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test("co-innovation tabs switch by mouse and keyboard", async ({ page }) => {
  await page.goto("/");
  const tab = (name: string) => page.getByRole("tab", { name });
  await tab("Neocloud providers").click();
  await expect(page.getByRole("tabpanel", { name: "Neocloud providers" })).toContainText("How soon can racks go live?");
  await page.keyboard.press("ArrowRight");
  await expect(tab("Data center developers")).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Data center developers" })).toContainText("What does the site need to provide?");
  await expect(page.getByRole("tabpanel")).toHaveCount(1);
});

test("the homepage choice carries into the form", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Cooling upgrade in an existing hall").click();
  await page.getByRole("button", { name: "Continue to load and site" }).click();
  await expect(page).toHaveURL(/\/design-review\?project=retrofit/);
});
