import { expect, test } from "@playwright/test";
import { findTask } from "../../content/exam";
import { query, register, removeE2eUsers, watchErrors } from "./support";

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
  await expect(page.getByText(/^To sum up, I believe/)).toBeVisible();

  await page.goto("/exam");
  await expect(page.getByText("11 / 12")).toBeVisible();
  await expect(page.getByText("საუკეთესო: 12 / 54")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a mock exam: answers survive a reload, and time running out hands them in", async ({ page }) => {
  const errors = watchErrors(page);
  const email = await register(page);
  await page.goto("/exam");
  await page.getByRole("link", { name: "საცდელი გამოცდა" }).click();
  await page.getByRole("button", { name: "დაწყება" }).click();
  await expect(page.getByRole("timer")).toHaveText(/^02:(30:00|29:\d\d)$/);
  await page.getByRole("radio", { name: "It had belonged to her grandfather." }).check();
  await page.getByRole("button", { name: /^დავალება 6/ }).click();
  await page.locator("section:visible").getByLabel("გამოტოვებული ადგილი 1", { exact: true }).selectOption("How are you?");
  await page.getByRole("button", { name: /^დავალება 7/ }).click();
  await page.getByLabel("შენი ესე").fill("Work teaches us a lot.");

  await page.reload();
  await expect(page.getByRole("radio", { name: "It had belonged to her grandfather." })).toBeChecked();
  await page.getByRole("button", { name: "დასრულება" }).first().click();
  await expect(page.getByText(/უპასუხო დაგრჩა 52 კითხვა/)).toBeVisible();
  await page.getByRole("button", { name: "გაგრძელება" }).click();

  await query(`UPDATE "ExamMock" SET "startedAt" = "startedAt" - interval '2 hours 29 minutes 57 seconds' WHERE "userId" = (SELECT id FROM "User" WHERE email = $1)`, [email]);
  await page.reload();
  await page.waitForURL("**/exam/mock/*");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("შედეგი: 2 / 54");
  await expect(page.getByText("Work teaches us a lot.")).toBeVisible();
  await page.getByText("6. საუბარი: აღადგინე დიალოგი").click();
  await expect(page.getByText(/მხოლოდ ამ კითხვას ერგება/)).toBeVisible();
  await page.goto("/exam");
  await expect(page.getByRole("link", { name: /2 \/ 54/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("essay practice: the plan and the checks are kept, length and paragraphs are counted", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/exam");
  await page.getByRole("link", { name: /თემა ნიმუშებით/ }).click();
  await page.getByRole("link", { name: /ტურიზმი/ }).click();
  await page.getByLabel("შესავალი").fill("more good than bad");
  const list = page.getByRole("list", { name: "თვითშეფასება" });
  await expect(list.getByText("120-170 სიტყვა: ახლა 0")).toBeVisible();
  await page.getByLabel("შენი ესე").fill(["one ", "two ", "three "].map((w) => w.repeat(45).trim()).join("\n\n"));
  await expect(list.getByText("120-170 სიტყვა: ახლა 135, შესრულებულია")).toBeVisible();
  await expect(list.getByText("სულ მცირე 3 აბზაცი: ახლა 3, შესრულებულია")).toBeVisible();
  await list.getByRole("checkbox").first().check();
  await page.reload();
  await expect(page.getByLabel("შესავალი")).toHaveValue("more good than bad");
  await expect(list.getByRole("checkbox").first()).toBeChecked();
  expect(errors).toEqual([]);
});

test("the calendar: a date gives a plan, and work of this week is ticked", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/exam");
  await page.getByRole("link", { name: /მომზადების კალენდარი/ }).click();
  // Six weeks and a day ahead there is always a skill to practise this week.
  await page.getByLabel("გამოცდის თარიღი").fill(new Date(Date.now() + 43 * 86_400_000).toISOString().slice(0, 10));
  await page.getByRole("button", { name: "გეგმის შედგენა" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^გამოცდამდე 4[234] დღეა$/);
  await expect(page.getByText("გამოცდის კვირა")).toBeVisible();

  const steps = page.getByRole("list", { name: "ამ კვირის საქმეები" });
  await steps.getByRole("link", { name: /^გამოცდის დავალება/ }).click();
  await page.waitForURL("**/exam/1/*");
  const gaps = page.getByLabel("გამოტოვებული ადგილი 1", { exact: true });
  await page.getByRole("button", { name: "შემოწმება" }).waitFor();
  if (await gaps.count()) await gaps.selectOption({ index: 1 });
  else await page.locator("fieldset label").first().click();
  await page.getByRole("button", { name: "შემოწმება" }).click();
  await expect(page.getByText(/^შენი ქულა:/)).toBeVisible();
  await page.goto("/exam/calendar");
  await expect(steps.getByRole("link", { name: /^გამოცდის დავალება.*შესრულებულია$/ })).toBeVisible();
  await page.goto("/exam");
  await expect(page.getByText(/^გამოცდამდე 4[234] დღეა$/)).toBeVisible();
  expect(errors).toEqual([]);
});
