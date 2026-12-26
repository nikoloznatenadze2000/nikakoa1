import { expect, test } from "@playwright/test";
import { query, register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(async () => {
  await removeE2eUsers();
  await query(`DELETE FROM "Payment" WHERE "userId" IS NULL`);
});

test("a learner pays on the bank's page, sees Premium and cancels the renewal", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/settings");
  await page.getByRole("link", { name: "პრემიუმზე გადასვლა" }).click();
  const pay = page.getByRole("button", { name: "გადახდა Apple Pay-ით ან ბარათით" });
  await expect(pay).toBeDisabled();
  await page.getByRole("checkbox", { name: /ვეთანხმები/ }).check();
  await pay.click();
  await page.getByRole("link", { name: "Decline" }).click();
  await expect(page.getByRole("heading", { name: "გადახდა არ შესრულდა" })).toBeVisible();
  await expect(page.getByText("ბარათზე საკმარისი თანხა არ არის.")).toBeVisible();

  await page.getByRole("link", { name: "ხელახლა ცდა" }).click();
  await page.getByRole("checkbox", { name: /ვეთანხმები/ }).check();
  await pay.click();
  await page.getByRole("link", { name: "Pay 19.9" }).click();
  await expect(page.getByRole("heading", { name: "პრემიუმი ჩაირთო" })).toBeVisible();

  await page.getByRole("link", { name: "ჩემი პრემიუმი" }).click();
  await expect(page.getByText("შემდეგი გადახდა:")).toBeVisible();
  await expect(page.getByText("გადახდილია")).toBeVisible();
  await page.getByRole("button", { name: "განახლების გაუქმება" }).click();
  await page.getByRole("button", { name: "დიახ, გააუქმე" }).click();
  await expect(page.getByText("თავისით არ განახლდება")).toBeVisible();
  await expect(page.getByText("ჩართულია", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
