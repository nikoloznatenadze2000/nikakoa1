import { devices, expect, test } from "@playwright/test";
import { register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("the site can be installed: the manifest and its icons load, one tap uses the browser's offer", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await page.request.get(href!)).json();
  expect(manifest).toMatchObject({ short_name: "LinguaPro", start_url: "/learn", display: "standalone" });
  for (const { src } of manifest.icons) expect((await page.request.get(src)).headers()["content-type"], src).toBe("image/png");

  await page.goto("/practice");
  const card = page.getByRole("region", { name: "აპის დაყენება" });
  // The page listens only once its scripts have run, which can be after it has loaded.
  await expect(async () => {
    await page.evaluate(() => {
      const offer = Object.assign(new Event("beforeinstallprompt"), { prompt: async () => { document.title = "asked"; return { outcome: "accepted" }; } });
      window.dispatchEvent(offer);
    });
    await expect(card).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 8_000 });
  await card.getByRole("button", { name: "დაყენება" }).click();
  await expect(page).toHaveTitle("asked");
  await expect(card).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("without internet a page explains what happened", async ({ page, context }) => {
  await page.goto("/login");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
  await context.setOffline(true);
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "ინტერნეტი არ არის" })).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("link", { name: "სცადე თავიდან" }).click();
  await expect(page.getByRole("button", { name: "ანგარიშის შექმნა" })).toBeVisible();
});

test("an iPhone gets the steps instead of a button", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, userAgent: devices["iPhone 15"].userAgent, viewport: { width: 393, height: 660 } });
  const page = await context.newPage();
  await register(page);
  await page.goto("/settings");
  const card = page.getByRole("region", { name: "აპის დაყენება" });
  await expect(card.getByText(/Add to Home Screen/)).toBeVisible();
  await expect(card.getByRole("button")).toHaveCount(0);
  await context.close();
});
