import { expect, test } from "@playwright/test";
import { openPlayer, playThrough, register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("the weekly review follows what the learner did", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "კვირის შეჯამება" }).click();
  await expect(page.getByText("ეს კვირა ჯერ ცარიელია")).toBeVisible();

  await playThrough(page, await openPlayer(page, () => page.goto("/play?kind=DAILY_QUIZ")), 1);
  await page.goto("/progress/week");
  await expect(page.getByText("დღის ქვიზი: 1")).toBeVisible();
  await expect(page.getByText("გაუსწორებელი შეცდომები: 1")).toBeVisible();
  await page.getByRole("link", { name: "გაიმეორე შეცდომები" }).click();
  await expect(page.getByText("1 / 1", { exact: true })).toBeAttached();
  expect(errors).toEqual([]);
});
