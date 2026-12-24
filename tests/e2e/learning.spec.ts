import { expect, test } from "@playwright/test";
import { openPlayer, playThrough, query, register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("a lesson with one mistake: feedback, results, next lesson, mistake review", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/learn");
  await page.getByRole("button", { name: /პირველი სიტყვები/ }).click();
  const start = page.getByRole("main").getByRole("link", { name: "დაიწყე გაკვეთილი" });
  const session = await openPlayer(page, () => start.click());
  await playThrough(page, session, 1, async () => {
    await expect(page.getByText("ეს სიტყვა ახალია, გული არ დაგაკლდა.")).toBeVisible();
  });

  await expect(page.getByText(/არასწორი: 1/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "გაკვეთილი დასრულდა!" })).toBeVisible();
  await expect(page.getByText("შენი პასუხი:")).toHaveCount(1);

  await page.getByRole("link", { name: "გაგრძელება" }).click();
  await expect(page.getByRole("img", { name: "5 გული 5-დან" })).toBeVisible();
  await expect(page.getByText("1 / 50 გაკვეთილი")).toBeVisible();
  await expect(page.getByRole("button", { name: /ზმნა to be, ღია/ })).toBeVisible();

  const review = await openPlayer(page, () => page.goto("/play?kind=MISTAKES"));
  await playThrough(page, review);
  await page.goto("/tests");
  await expect(page.getByText("გასასწორებელი შეცდომა არ გაქვს.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a lesson stops when the hearts run out and offers a way back", async ({ page }) => {
  const email = await register(page);
  await query(`UPDATE "UserProfile" SET hearts = 1, "heartsAt" = now() WHERE "userId" = (SELECT id FROM "User" WHERE email = $1)`, [email]);
  // Only words the learner has met before cost a heart.
  await query(`INSERT INTO "UserVocabulary" ("userId", "vocabularyId") SELECT DISTINCT u.id, v."vocabularyId" FROM "User" u, "LessonVocabulary" v WHERE u.email = $1`, [email]);
  await page.reload();
  await page.getByRole("button", { name: /პირველი სიტყვები/ }).click();
  const session = await openPlayer(page, () => page.getByRole("link", { name: "დაიწყე გაკვეთილი" }).click());
  // The first step is a matching board; every picture gets the next picture's word.
  const board = session.exercises[0]!;
  const options = page.getByRole("group", { name: "ვარიანტები" });
  const keys = await query<{ questionId: string; text: string }>(`SELECT "questionId", text FROM "Answer" WHERE "isCorrect" AND "questionId" = ANY($1)`, [board.questions.map((q) => q.id)]);
  for (const i of board.questions.keys()) await options.getByRole("button", { name: keys.find((k) => k.questionId === board.questions[(i + 1) % board.questions.length]!.id)!.text, exact: true }).click();
  await page.getByRole("button", { name: "შემოწმება" }).click();
  await page.getByRole("button", { name: "გაგრძელება" }).click();
  await expect(page.getByRole("heading", { name: "გულები დაგიმთავრდა" })).toBeVisible();
  const review = await openPlayer(page, () => page.getByRole("link", { name: "გაიმეორე და აიღე გული" }).click());
  expect(review.kind).toBe("MISTAKES");
  await playThrough(page, review);
  await expect(page.getByText("ვარჯიშით ერთი გული დაიბრუნე")).toBeVisible();
});

test("a film scene: it plays, subtitles follow, a word pauses it and shows its meaning", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/films");
  await page.getByRole("link", { name: /ღამე მშვიდობისა, სკეილს/ }).click();
  await page.getByRole("button", { name: "ჩართე ფრაზა: Hey, sit still." }).click();
  const video = page.locator("video");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(5.8);
  await expect(page.getByText("ეი, წყნარად იჯექი.")).toHaveCount(2);
  await page.getByRole("button", { name: "sit still", exact: true }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "გაჩერდი" })).toBeVisible();
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);

  await playThrough(page, await openPlayer(page, () => page.getByRole("link", { name: "უპასუხე კითხვებს" }).click()));
  await expect(page.getByRole("heading", { name: "ვარჯიში დასრულდა!" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("listening: the recording plays, speeds work, the transcript opens after the questions", async ({ page }) => {
  await register(page);
  await page.goto("/listening");
  await page.getByRole("link", { name: /ორი ყავა, გთხოვთ/ }).click();
  const audio = page.locator("audio").first();
  await page.getByRole("button", { name: "მოსმენა", exact: true }).click();
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0.5);
  for (const speed of [0.75, 1.25, 1.5]) {
    await page.getByRole("button", { name: `${speed}x` }).click();
    expect(await audio.evaluate((el: HTMLAudioElement) => el.playbackRate)).toBe(speed);
  }
  await page.getByRole("button", { name: "პაუზა" }).click();
  await expect(page.getByRole("heading", { name: "ტრანსკრიპტი" })).toHaveCount(0);

  const session = await openPlayer(page, () => page.getByRole("link", { name: "უპასუხე კითხვებს" }).click());
  await playThrough(page, session);
  await page.getByRole("link", { name: "ნახე ტრანსკრიპტი" }).click();
  await expect(page.getByRole("heading", { name: "ტრანსკრიპტი" })).toBeVisible();
  await expect(page.getByText("შედეგი 100%")).toBeVisible();
});

test("vocabulary: add an own word, find it, review it, delete it", async ({ page }) => {
  await register(page);
  await page.goto("/vocabulary");
  await page.getByText("დაამატე საკუთარი სიტყვა").click();
  await page.getByLabel("სიტყვა ინგლისურად").fill("vineyard-e2e");
  await page.getByLabel("თარგმანი", { exact: true }).fill("ვენახი");
  await page.getByRole("button", { name: "დამატება" }).click();
  await expect(page.getByText("სიტყვა დაემატა")).toBeVisible();

  await page.goto("/vocabulary/review");
  await page.getByRole("button", { name: "აჩვენე თარგმანი" }).click();
  await expect(page.getByText("ვენახი")).toBeVisible();
  await page.getByRole("button", { name: "ვიცოდი" }).click();
  await expect(page.getByText("გაიმეორე 1 სიტყვა")).toBeVisible();

  await page.goto("/vocabulary?q=vineyard-e2e");
  await page.getByRole("button", { name: "წაშალე: vineyard-e2e" }).click();
  await expect(page.getByText("სიტყვა ვერ მოიძებნა")).toBeVisible();
});

test("vocabulary: pick a topic and study its first words", async ({ page }) => {
  await register(page);
  await page.goto("/vocabulary");
  await page.getByRole("link", { name: /იდიომები/ }).click();
  await expect(page.getByRole("heading", { name: "a piece of cake" })).toBeVisible();
  await page.getByRole("button", { name: "ისწავლე 10 ახალი სიტყვა" }).click();
  await expect(page.getByText("1 / 10")).toBeVisible();
});

test("a grammar quiz and a skill test end with a report", async ({ page }) => {
  await register(page);
  await page.goto("/grammar/articles");
  await playThrough(page, await openPlayer(page, () => page.getByRole("link", { name: "მოკლე ტესტი" }).click()));
  await expect(page.getByText("100%").first()).toBeVisible();

  await page.goto("/tests");
  await page.getByRole("listitem").filter({ hasText: "გრამატიკის ტესტი: A1-A2" }).getByRole("link").click();
  const start = page.getByRole("main").getByRole("link", { name: "დაიწყე ტესტი" });
  await playThrough(page, await openPlayer(page, () => start.click()), 2);
  await expect(page.getByRole("heading", { name: "შენი ანგარიში" })).toBeVisible();
  await expect(page.getByText(/არასწორი: 2/)).toBeVisible();
});

test("reading: a word shows its translation, the questions can be answered", async ({ page }) => {
  await register(page);
  await page.goto("/reading");
  await page.getByRole("link", { name: /კატა მაღაზიაში/ }).click();
  await page.getByRole("button", { name: "hungry", exact: true }).click();
  const card = page.getByRole("status").filter({ hasText: "მშიერი" });
  await expect(card).toContainText("კატას ყოველთვის შია.");
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await playThrough(page, await openPlayer(page, () => page.getByRole("link", { name: "უპასუხე კითხვებს" }).click()));
  await page.getByRole("link", { name: "ტექსტზე დაბრუნება" }).click();
  await expect(page.getByText("შედეგი 100%")).toBeVisible();
});

test("writing without an AI key keeps the text and says why there is no score", async ({ page }) => {
  await register(page);
  await page.goto("/writing");
  await page.getByRole("link", { name: /ჩემი დილა/ }).click();
  await page.getByLabel("შენი ტექსტი").fill("I get up at seven. I drink coffee and I read the news.");
  await page.getByRole("button", { name: "გაგზავნა" }).click();
  await page.waitForURL("**/writing/result/*");
  await expect(page.getByText("I get up at seven.")).toBeVisible();
  await expect(page.getByText(/AI/).first()).toBeVisible();
});

test("grammar: tables are drawn as tables, and the mistakes of Georgian speakers can be practised", async ({ page }) => {
  await register(page);
  await page.goto("/grammar");
  await page.getByRole("link", { name: /ქართველების ხშირი შეცდომები/ }).click();
  await expect(page.getByRole("table").getByRole("cell", { name: "on Monday" })).toBeVisible();
  await expect(page.getByText("|---|")).toHaveCount(0);
  await playThrough(page, await openPlayer(page, () => page.getByRole("link", { name: "სავარჯიშოები" }).click()));
  await expect(page.getByRole("heading", { name: "ვარჯიში დასრულდა!" })).toBeVisible();
});

test("listening: a conversation can be heard in both accents", async ({ page }) => {
  await register(page);
  await page.goto("/listening");
  await page.getByRole("link", { name: /ორი ყავა, გთხოვთ/ }).click();
  const audio = page.locator("audio").first();
  const first = await audio.getAttribute("src");
  await expect(page.getByRole("button", { name: "ამერიკული", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "ბრიტანული", exact: true }).click();
  await expect(audio).not.toHaveAttribute("src", first!);
  await page.getByRole("button", { name: "მოსმენა", exact: true }).click();
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0.3);
});
