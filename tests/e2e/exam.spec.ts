import { expect, test } from "@playwright/test";
import { findTask } from "../../content/exam";
import { register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("exam tasks: gaps and questions are marked with explanations, the best score is kept", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/practice");
  await page.getByRole("link", { name: /ეროვნული გამოცდა/ }).click();
  await page.getByRole("link", { name: /გრამატიკა: შეავსე ტექსტი/ }).click();
  const items = findTask("1", 5)!.items;
  for (const [i, item] of items.entries()) await page.getByLabel(`გამოტოვებული ადგილი ${i + 1}`, { exact: true }).selectOption(i === 0 ? "for" : item.answer);
  await page.getByRole("button", { name: "შემოწმება" }).click();
  await expect(page.getByText("შენი ქულა: 11 / 12")).toBeVisible();
  await expect(page.getByText(/დაწყების მომენტს since აჩვენებს/)).toBeVisible();

  await page.goto("/exam/1/1");
  await page.getByRole("button", { name: "მოსმენა", exact: true }).click();
  await expect.poll(() => page.locator("audio").evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0.3);
  await page.getByRole("radio", { name: "It had belonged to her grandfather." }).check();
  await page.getByRole("button", { name: "შემოწმება" }).click();
  await expect(page.getByText("შენი ქულა: 1 / 8")).toBeVisible();

  await page.goto("/exam/1/7");
  await page.getByLabel("შენი ესე").fill("I agree with this idea.");
  await expect(page.getByText(/^5 სიტყვა/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("შენი ესე")).toHaveValue("I agree with this idea.");
  await page.getByRole("button", { name: "ნიმუშის ნახვა" }).click();
  await expect(page.getByText(/^To sum up/)).toBeVisible();

  await page.goto("/exam");
  await expect(page.getByText("11 / 12")).toBeVisible();
  await expect(page.getByText("საუკეთესო: 12 / 54")).toBeVisible();
  expect(errors).toEqual([]);
});
