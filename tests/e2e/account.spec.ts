import { expect, test } from "@playwright/test";
import { PASSWORD, register, removeE2eUsers } from "./support";

test.afterAll(removeE2eUsers);

test("a visitor can try a question on the landing page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "is", exact: true }).click();
  await expect(page.getByText("არასწორია")).toBeVisible();
  await page.getByRole("button", { name: "are", exact: true }).click();
  await expect(page.getByText("სწორია", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "დაიწყე უფასოდ" }).click();
  await expect(page.getByRole("heading", { name: "რეგისტრაცია" })).toBeVisible();
});

test("private pages send a visitor to the login page", async ({ page }) => {
  for (const path of ["/dashboard", "/learn", "/settings", "/admin"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login/);
  }
  expect((await page.request.post("/api/sessions", { data: { kind: "DAILY" } })).status()).toBeGreaterThanOrEqual(400);
});

test("register, log out, fail and succeed to log in", async ({ page }) => {
  const email = await register(page);
  await page.getByRole("button", { name: "გასვლა" }).click();
  await page.waitForURL("**/login");
  await page.getByLabel("ელფოსტა").fill(email);
  await page.getByLabel("პაროლი").fill("wrong-password");
  await page.getByRole("button", { name: "შესვლა" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "პაროლი" })).toBeVisible();
  await page.getByLabel("პაროლი").fill(PASSWORD);
  await page.getByRole("button", { name: "შესვლა" }).click();
  await page.waitForURL("**/learn");
});

test("a learner without a goal picks one and gets matching suggestions", async ({ page }) => {
  await register(page);
  await page.goto("/practice");
  await page.getByRole("button", { name: "მოგზაურობა" }).click();
  await expect(page.getByRole("heading", { name: "შენი მიზნისთვის: მოგზაურობა" })).toBeVisible();
  await page.getByRole("link", { name: /^მოგზაურობა/ }).click();
  await page.waitForURL("**/vocabulary?category=travel");
  await page.goto("/settings");
  await expect(page.getByLabel("რისთვის სწავლობ?")).toHaveValue("TRAVEL");
});

test("profile changes and the dark theme survive a reload", async ({ page }) => {
  await register(page);
  await page.goto("/settings");
  await page.getByLabel("სახელი").fill("ნინო");
  await page.getByRole("button", { name: "შენახვა", exact: true }).click();
  await expect(page.getByText("შენახულია").first()).toBeVisible();
  await page.getByRole("button", { name: "ღია ან მუქი თემა" }).click();
  await page.reload();
  await expect(page.getByLabel("სახელი")).toHaveValue("ნინო");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
