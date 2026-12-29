import { expect, test } from "@playwright/test";
import { validLead } from "./helpers";

const from = (n: number) => ({ "x-forwarded-for": `10.0.0.${n}` });

test("full submission, with answers kept when going back", async ({ page }) => {
  await page.goto("/design-review?product=dry-cooler");
  await page.getByLabel("New data center").check();
  await page.getByRole("button", { name: "Continue to load and site" }).click();
  await page.getByLabel("IT load", { exact: true }).fill("2.5");
  await page.getByLabel("IT load unit").selectOption("MW");
  await page.getByLabel("Rack density, kW per rack").fill("80");
  await page.getByLabel("Europe").check();
  await page.getByRole("button", { name: "Continue to timing" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("IT load", { exact: true })).toHaveValue("2.5");
  await expect(page.getByLabel("Europe")).toBeChecked();
  await page.getByRole("button", { name: "Continue to timing" }).click();
  await page.getByLabel("6 to 12 months").check();
  await page.getByLabel("Design in progress").check();
  await page.getByRole("button", { name: "Continue to your details" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Work email").fill("test@example.com");
  await page.getByLabel("Company").fill("Example Co");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Your request is complete" })).toBeFocused();
  await expect(page.getByRole("status")).toContainText("Nothing was sent to ALPHES");
  for (const text of ["Dry Cooler", "2.5 MW", "80 kW per rack", "Europe", "test@example.com"]) await expect(page.getByText(text, { exact: true })).toBeVisible();
});

test("invalid input explains how to fix it and keeps the step", async ({ page }) => {
  await page.goto("/design-review");
  await page.getByRole("button", { name: "Continue to load and site" }).click();
  await expect(page.getByText("Choose the option closest to your project.")).toBeVisible();
  await page.getByLabel("New data center").check();
  await page.getByRole("button", { name: "Continue to load and site" }).click();
  await page.getByLabel("IT load", { exact: true }).fill("lots");
  await page.getByRole("button", { name: "Continue to timing" }).click();
  const load = page.getByLabel("IT load", { exact: true });
  await expect(load).toBeFocused();
  await expect(load).toHaveAttribute("aria-invalid", "true");
  await expect(load).toHaveAccessibleDescription(/Use digits only/);
  await expect(page.getByText("Choose the region the site is in.")).toBeVisible();
  await load.fill("5000");
  await page.getByLabel("IT load unit").selectOption("MW");
  await page.getByRole("button", { name: "Continue to timing" }).click();
  await expect(page.getByText("Check whether the unit should be kW.")).toBeVisible();
});

test("the homepage question carries into the form", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Cooling upgrade in an existing hall").check();
  await page.getByRole("button", { name: "Continue to load and site" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Load and site" })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Cooling upgrade in an existing hall")).toBeChecked();
});

test("server validates, ignores bots and limits rate", async ({ request }) => {
  const post = (data: unknown, n: number, headers = {}) => request.post("/api/design-review", { data, headers: { ...from(n), ...headers } });
  expect((await post(validLead, 1)).status()).toBe(200);
  const bad = await post({ ...validLead, email: "nope" }, 1);
  expect(bad.status()).toBe(422);
  expect((await bad.json()).fields.email).toContain("full email address");
  expect((await post({ ...validLead, product: "unknown-thing" }, 1)).status()).toBe(422);
  expect((await post({ ...validLead, extra: 1 }, 1)).status()).toBe(422);
  expect((await post({ website: "http://spam.example" }, 1)).status()).toBe(200);
  expect((await post(validLead, 1, { origin: "https://evil.example" })).status()).toBe(403);
  expect((await post({ ...validLead, notes: "x".repeat(20_000) }, 1)).status()).toBe(413);
  const limit = Number(process.env.LEAD_RATE_LIMIT) || 10;
  const codes: number[] = [];
  for (let i = 0; i <= limit; i++) codes.push((await post(validLead, 2)).status());
  expect(codes.slice(0, limit).every((c) => c === 200)).toBe(true);
  expect(codes[limit]).toBe(429);
});
