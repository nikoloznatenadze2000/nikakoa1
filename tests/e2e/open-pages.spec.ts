import { expect, test } from "@playwright/test";
import { register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("grammar opens without an account and can be found by search engines", async ({ page, request, baseURL }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: /ინგლისური გრამატიკა ქართულად/ }).click();
  await page.getByRole("link", { name: /Present Simple/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Present Simple/ })).toBeVisible();
  await expect(page).toHaveTitle(/Present Simple.*LinguaPro/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}/grammar/present-simple`);
  await expect(page.getByRole("heading", { name: "ხშირი შეცდომები" })).toBeVisible();
  await expect(page.getByRole("link", { name: "სავარჯიშოები" })).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("link", { name: "დაიწყე უფასოდ" })).toHaveAttribute("href", "/register");

  // Premium topics give away only their summary.
  await page.goto("/grammar/conditionals");
  await expect(page.getByText("პრემიუმ გეგმაშია")).toBeVisible();
  await expect(page.getByRole("heading", { name: "მაგალითები" })).toHaveCount(0);
  expect((await page.goto("/grammar/no-such-topic"))!.status()).toBe(404);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${baseURL}/grammar/present-simple</loc>`);
  expect(sitemap).not.toContain("conditionals");
  expect(await (await request.get("/robots.txt")).text()).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
  await page.goto("/vocabulary");
  await expect(page).toHaveURL(/\/login$/);
  expect(errors).toEqual([]);
});

test("a learner sees the usual menu and the exercises", async ({ page }) => {
  await register(page);
  await page.goto("/grammar/present-simple");
  await expect(page.getByRole("link", { name: "სავარჯიშოები" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "მთავარი მენიუ" })).toBeVisible();
  await expect(page.getByRole("link", { name: "დაიწყე უფასოდ" })).toHaveCount(0);
});

test("the pages Google Play links to open without an account, and the site vouches for the Android app", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { level: 1, name: "კონფიდენციალურობის პოლიტიკა" })).toBeVisible();
  await page.getByRole("link", { name: "როგორ წავშალო ანგარიში" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "LinguaPro: ანგარიშის წაშლა" })).toBeVisible();
  const reply = await page.request.get("/.well-known/assetlinks.json");
  expect(reply.headers()["content-type"]).toContain("application/json");
  expect((await reply.json())[0].target.package_name).toBe("ge.linguapro.app");
});
