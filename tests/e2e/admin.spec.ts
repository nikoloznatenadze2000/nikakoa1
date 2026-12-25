import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { openPlayer, playThrough, query, register, registerAdmin, removeE2eUsers } from "./support";

const mark = `E2E ${randomUUID().slice(0, 8)}`;

test.afterAll(async () => {
  await query(`DELETE FROM "GrammarTopic" WHERE "titleKa" LIKE 'E2E %'`);
  await removeE2eUsers();
});

test("a learner cannot open the admin panel or its API", async ({ page }) => {
  await register(page);
  await page.goto("/admin");
  await expect(page.getByRole("navigation", { name: "ადმინ პანელი" })).toHaveCount(0);
  expect((await page.request.post("/api/admin/content/courses", { data: {} })).status()).toBe(403);
});

test("an admin creates a topic with an exercise, publishes it, a learner uses it, then it is hidden", async ({ page, browser }) => {
  await registerAdmin(page);
  await page.goto("/admin/content/grammar/new");
  await page.getByLabel("სათაური ქართულად").fill(mark);
  await page.getByLabel("სათაური ინგლისურად").fill("Test topic");
  const slug = mark.toLowerCase().replace(" ", "-");
  await page.getByLabel(/მისამართ/).fill(slug);
  for (const box of await page.getByRole("textbox").all()) if ((await box.inputValue()) === "" && (await box.getAttribute("required")) !== null) await box.fill("საცდელი ტექსტი");
  await page.getByRole("button", { name: "დამატება", exact: true }).click();
  await page.waitForURL(/\/admin\/content\/grammar\/(?!new)/);

  await page.getByRole("button", { name: "სავარჯიშოს დამატება" }).first().click();
  const editor = page.getByRole("group", { name: "სავარჯიშოს რედაქტორი" });
  await editor.getByLabel(/^კითხვა ან წინადადება/).fill("She ___ happy.");
  for (const [i, text] of ["is", "are", "am"].entries()) await editor.getByLabel(`პასუხი ${i + 1}`, { exact: true }).fill(text);
  await editor.getByLabel("ახსნა ქართულად").fill("she-სთან is იხმარება.");
  await editor.getByRole("button", { name: "სავარჯიშოს შენახვა" }).click();
  await expect(page.getByRole("heading", { name: "სავარჯიშოები (1)" })).toBeVisible();

  await page.getByLabel("გამოქვეყნებულია").check();
  await page.getByRole("button", { name: "შენახვა", exact: true }).click();
  await expect(page.getByText("ცვლილებები შენახულია")).toBeVisible();

  const learner = await (await browser.newContext()).newPage();
  await register(learner);
  await learner.goto(`/grammar/${slug}`);
  await expect(learner.getByRole("heading", { name: mark })).toBeVisible();
  await playThrough(learner, await openPlayer(learner, () => learner.getByRole("link", { name: "სავარჯიშოები" }).click()));

  await page.goto(`/admin/content/grammar?q=${encodeURIComponent(mark)}`);
  await page.getByRole("row").filter({ hasText: mark }).getByRole("switch").click();
  await expect(page.getByText("მასალა დამალულია")).toBeVisible();
  await learner.goto(`/grammar/${slug}`);
  await expect(learner.getByRole("heading", { name: "გვერდი ვერ მოიძებნა" })).toBeVisible();
  await expect(learner.getByRole("heading", { name: mark })).toHaveCount(0);
});

test("an admin uploads a recording and gives a learner premium", async ({ page, browser }) => {
  const learner = await (await browser.newContext()).newPage();
  const email = await register(learner);
  await registerAdmin(page);

  await page.goto("/admin/audio");
  const [clip] = await query<{ key: string }>(`SELECT key FROM "AudioFile" WHERE key LIKE 'seed/%' LIMIT 1`);
  const uploaded = page.waitForResponse((r) => r.url().includes("/api/admin/audio") && r.request().method() === "POST");
  await page.locator("input[type=file]").setInputFiles(`storage/audio/${clip!.key}`);
  const { id } = (await (await uploaded).json()) as { id: string };
  expect((await page.request.get(`/api/audio/${id}`)).headers()["content-type"]).toContain("audio/mpeg");
  expect((await page.request.delete(`/api/admin/audio/${id}`)).ok()).toBe(true);

  const [user] = await query<{ id: string }>(`SELECT id FROM "User" WHERE email = $1`, [email]);
  await page.goto(`/admin/users/${user!.id}`);
  await page.getByRole("button", { name: "პრემიუმის ჩართვა" }).click();
  await expect(page.getByText("პრემიუმ გეგმა ჩაირთო")).toBeVisible();
  await page.getByLabel("AI საუბარი დღეში, მხოლოდ ამ მომხმარებლისთვის").fill("40");
  await page.getByRole("button", { name: "შენახვა" }).click();
  await expect(page.getByText("საუბრების ლიმიტი შეიცვალა")).toBeVisible();
  expect(await query(`SELECT "talksPerDay" FROM "UserProfile" WHERE "userId" = $1`, [user!.id])).toEqual([{ talksPerDay: 40 }]);
  await learner.goto("/listening");
  await learner.getByRole("link", { name: /კვარტალური შედეგები/ }).click();
  await expect(learner.getByRole("link", { name: "უპასუხე კითხვებს" })).toBeVisible();

  await page.getByRole("button", { name: "ანგარიშის შეჩერება" }).click();
  await expect(page.getByText("ანგარიში შეჩერდა")).toBeVisible();
  await learner.goto("/dashboard");
  await expect(learner).toHaveURL(/\/login/);
});
