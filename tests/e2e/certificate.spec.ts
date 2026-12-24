import { expect, test } from "@playwright/test";
import { query, register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("a passed level exam gives a certificate that fits one printed page", async ({ page }) => {
  const errors = watchErrors(page);
  const email = await register(page, "ელენე ბერიძე");
  expect((await page.goto("/certificate/A1"))!.status()).toBe(404);

  const id = `e2e-${Date.now()}`;
  await query(`INSERT INTO "LearningSession" (id, "userId", kind, mode, "titleKa", "completedAt", score) SELECT $1, id, 'ASSESSMENT', 'TEST', 'A1', now(), 88 FROM "User" WHERE email = $2`, [id, email]);
  await query(
    `INSERT INTO "TestResult" (id, "userId", "sessionId", "assessmentId", score, correct, total, passed, "bySkill")
     SELECT $1, u.id, $1, a.id, 88, 22, 25, true, '{}' FROM "User" u, "Assessment" a JOIN "Level" l ON l.id = a."levelId" WHERE u.email = $2 AND a.kind = 'LEVEL_EXAM' AND l.cefr = 'A1'`,
    [id, email],
  );
  await page.goto(`/results/${id}`);
  await page.getByRole("link", { name: "ნახე შენი სერტიფიკატი" }).click();
  await expect(page.getByRole("heading", { name: "სერტიფიკატი" })).toBeVisible();
  await expect(page.getByRole("article")).toContainText("ელენე ბერიძე");
  await expect(page.getByRole("article")).toContainText("88%");
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  expect((await page.goto("/certificate/B1"))!.status()).toBe(404);

  await page.goto("/progress");
  await page.getByRole("link", { name: /88%/ }).first().click();
  await expect(page.getByRole("button", { name: "ბეჭდვა ან PDF" })).toBeVisible();
  expect(errors).toEqual([]);
});
