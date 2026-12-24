import { expect, test } from "@playwright/test";
import { newEmail, PASSWORD, query, register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("a friend joins through the link and both see the shared goal", async ({ page, browser }) => {
  const errors = watchErrors(page);
  await register(page, "ელენე");
  await page.goto("/league");
  await page.getByRole("link", { name: /მეგობრები/ }).click();
  const link = new URL(await page.getByLabel("შენი მოწვევის ბმული").inputValue()).pathname;
  await page.goto(link);
  await expect(page.getByText("ეს შენი ბმულია")).toBeVisible();

  // The friend already has an account but is signed out.
  const other = await (await browser.newContext()).newPage();
  const email = await register(other, "გიორგი");
  await other.context().clearCookies();
  await other.goto(link);
  await expect(other.getByRole("heading", { name: "ელენე გეპატიჟება" })).toBeVisible();
  await other.getByRole("link", { name: "უკვე მაქვს ანგარიში" }).click();
  await other.getByLabel("ელფოსტა").fill(email);
  await other.getByLabel("პაროლი").fill(PASSWORD);
  await other.getByRole("button", { name: "შესვლა" }).click();
  await other.getByRole("button", { name: "მეგობრად დამატება" }).click();
  await expect(other.getByRole("heading", { name: "ელენე" })).toBeVisible();

  await query(`INSERT INTO "DailyGoal" ("userId", day, "goalXp", xp) SELECT id, (now() AT TIME ZONE 'Asia/Tbilisi')::date, 50, 260 FROM "User" WHERE email = $1 ON CONFLICT ("userId", day) DO UPDATE SET xp = 260`, [email]);
  await page.goto("/friends");
  await expect(page.getByText("260 / 500 XP")).toBeVisible();
  await page.getByLabel("კვირის მიზანი").selectOption("250");
  await expect(page.getByText("მიზანი შეასრულეთ!")).toBeVisible();
  await page.getByRole("button", { name: "წაშლა" }).click();
  await page.getByRole("button", { name: "დიახ, წაშალე" }).click();
  await expect(page.getByText("ჯერ მეგობარი არ დაგიმატებია")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a new learner who wants the placement test keeps the invitation", async ({ page, browser }) => {
  await register(page, "ელენე");
  await page.goto("/friends");
  const link = new URL(await page.getByLabel("შენი მოწვევის ბმული").inputValue()).pathname;
  const other = await (await browser.newContext()).newPage();
  await other.goto(link);
  await other.getByRole("link", { name: "უფასო რეგისტრაცია" }).click();
  await expect(other.getByRole("link", { name: "შედი" })).toHaveAttribute("href", `/login?invite=${link.split("/").at(-1)}`);
  await other.getByLabel("სახელი").fill("გიორგი");
  await other.getByLabel("ელფოსტა").fill(newEmail());
  await other.getByLabel("პაროლი").fill(PASSWORD);
  await other.getByRole("button", { name: "ანგარიშის შექმნა" }).click();
  await other.getByRole("button", { name: "მეგობრად დამატება" }).click();
  await other.waitForURL("**/placement");
  await page.reload();
  await expect(page.getByRole("heading", { name: "გიორგი" })).toBeVisible();
  await other.goto("/invite/AAAAAAAAAAA");
  await expect(other.getByText("მოწვევის ბმული აღარ მუშაობს")).toBeVisible();
});
