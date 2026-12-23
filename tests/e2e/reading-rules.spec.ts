import { expect, test } from "@playwright/test";
import { register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("a reading rule: recordings play, and the game runs to its end", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/practice");
  await page.getByRole("main").getByRole("link", { name: /კითხვის წესები/ }).click();
  await page.getByRole("link", { name: /ჩუმი e სიტყვის ბოლოს/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "ჩუმი e სიტყვის ბოლოს" })).toBeVisible();

  const recording = page.waitForResponse((r) => r.url().includes("/api/audio/"));
  await page.getByRole("button", { name: "მოუსმინე: cake, ტორტი" }).click();
  const response = await recording;
  expect([200, 206]).toContain(response.status());
  expect(response.headers()["content-type"]).toBe("audio/mpeg");

  await page.getByRole("button", { name: "დაწყება" }).click();
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByText(`${i} / 8`, { exact: true })).toBeVisible();
    await page.getByRole("group", { name: "პასუხები" }).getByRole("button").first().click();
    await expect(page.getByRole("status").filter({ hasText: /სწორია!|სწორი პასუხია/ })).toBeVisible();
    await page.getByRole("button", { name: i < 8 ? "შემდეგი" : "დასრულება", exact: true }).click();
  }
  await expect(page.getByText(/^სწორია \d \/ 8$/)).toBeVisible();
  expect(errors).toEqual([]);
});
