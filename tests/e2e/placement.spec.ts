import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { PLACEMENT } from "@/lib/placement";
import { PASSWORD, query, register, removeE2eUsers } from "./support";

test.afterAll(removeE2eUsers);

const KEYS = new Map(Object.entries(PLACEMENT).flatMap(([level, list]) => list.map((q) => [q.prompt, { level, right: q.right }] as const)));

/** Answers what the given levels teach and says "I don't know" to the rest. */
async function takeTest(page: Page, knows: string[]) {
  await page.getByRole("button", { name: "ტესტის დაწყება" }).click();
  const result = page.getByRole("heading", { name: /^შენი დონეა/ });
  for (let n = 1; !(await result.isVisible()); n++) {
    await expect(page.getByText(`კითხვა ${n}`, { exact: true })).toBeVisible();
    const key = KEYS.get(await page.locator("p[lang=en]").innerText())!;
    await page.getByRole("button", { name: knows.includes(key.level) ? key.right : "არ ვიცი", exact: true }).click();
    await expect(page.getByText(`კითხვა ${n}`, { exact: true })).toBeHidden();
  }
}

test("a new learner who is unsure takes the test and starts at the level it finds", async ({ page }) => {
  const email = `${randomUUID()}@e2e.local`;
  await query(`DELETE FROM "RateLimit" WHERE key LIKE 'POST:/api/auth/register:%'`);
  await page.goto("/register");
  await page.getByLabel("სახელი").fill("დათო");
  await page.getByLabel("ელფოსტა").fill(email);
  await page.getByLabel("პაროლი").fill(PASSWORD);
  await page.getByRole("button", { name: "ანგარიშის შექმნა" }).click();
  await page.waitForURL("**/placement");
  await takeTest(page, ["A1"]);
  await expect(page.getByRole("heading", { name: "შენი დონეა A2" })).toBeVisible();
  await page.getByRole("button", { name: "დავიწყოთ A2-ით" }).click();
  await page.waitForURL("**/learn?level=A2");
  const [profile] = await query<{ currentLevel: string }>(`SELECT p."currentLevel" FROM "UserProfile" p JOIN "User" u ON u.id = p."userId" WHERE u.email = $1`, [email]);
  expect(profile!.currentLevel).toBe("A2");
  await query(`DELETE FROM "User" WHERE email = $1`, [email]);
});

test("a level outside the free plan starts at the highest open one", async ({ page }) => {
  await register(page);
  await page.goto("/settings");
  await page.getByRole("link", { name: "შეამოწმე შენი დონე" }).click();
  await takeTest(page, ["A1", "A2", "B1", "B2"]);
  await expect(page.getByRole("heading", { name: "შენი დონეა C1" })).toBeVisible();
  await expect(page.getByText("C1 გაკვეთილები პრემიუმ გეგმაშია")).toBeVisible();
  await page.getByRole("button", { name: "დავიწყოთ B1-ით" }).click();
  await page.waitForURL("**/learn?level=B1");
});
