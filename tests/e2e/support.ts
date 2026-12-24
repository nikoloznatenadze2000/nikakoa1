import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { Pool } from "pg";
import type { PlayerExercise, PlayerSession } from "@/lib/player-types";

const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL ?? "postgresql://linguapro:linguapro@localhost:5432/linguapro_test", max: 2 });
export const PASSWORD = "learn-english-1";
const created: string[] = [];

export async function query<T extends object>(sql: string, values: unknown[] = []): Promise<T[]> {
  return (await pool.query<T>(sql, values)).rows;
}

/** An address that is removed, with its account, after the test file. */
export function newEmail(): string {
  const email = `${randomUUID()}@e2e.local`;
  created.push(email);
  return email;
}

export async function register(page: Page, name = "ელენე"): Promise<string> {
  const email = newEmail();
  // Every test registers from one address, which the sign-up limit rightly stops.
  await query(`DELETE FROM "RateLimit" WHERE key LIKE 'POST:/api/auth/register:%'`);
  await page.goto("/register");
  await page.getByLabel("სახელი").fill(name);
  await page.getByLabel("ელფოსტა").fill(email);
  await page.getByLabel("პაროლი").fill(PASSWORD);
  await page.getByLabel("შენი დონე").selectOption("A1");
  await page.getByRole("button", { name: "ანგარიშის შექმნა" }).click();
  await page.waitForURL("**/learn");
  return email;
}

export async function registerAdmin(page: Page): Promise<string> {
  const email = await register(page, "ადმინი");
  await query(`UPDATE "User" SET role = 'ADMIN' WHERE email = $1`, [email]);
  return email;
}

/** Removes the accounts this test file created; other files may still be running. */
export const removeE2eUsers = () => query(`DELETE FROM "User" WHERE email = ANY($1)`, [created]);

/** Fails the test on any uncaught error in the page. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  return errors;
}

interface Key { questionId: string; id: string; text: string; isCorrect: boolean }

/** Opens an exercise link and returns the session the player received. */
export async function openPlayer(page: Page, open: () => Promise<unknown>): Promise<PlayerSession> {
  const reply = page.waitForResponse((r) => r.url().endsWith("/api/sessions") && r.request().method() === "POST");
  await open();
  const response = await reply;
  expect(response.ok(), await response.text()).toBe(true);
  return (await response.json()) as PlayerSession;
}

async function answer(page: Page, exercise: PlayerExercise, index: number, keys: Key[], right: boolean) {
  const question = exercise.questions[index]!;
  const own = keys.filter((k) => k.questionId === question.id);
  const correct = own.find((k) => k.isCorrect);
  if (exercise.type === "PRONUNCIATION" || exercise.type === "SPEAKING_QUESTION") {
    await page.getByRole("button", { name: "ახლა ვერ ვლაპარაკობ, გამოტოვე" }).click();
    return "skipped";
  }
  if (question.options) {
    const option = question.options.find((o) => (o.id === correct!.id) === right)!;
    await page.getByRole("radio", { name: option.text, exact: true }).click();
  } else if (question.tokens) {
    const tiles = page.getByRole("group", { name: "სიტყვები", exact: true });
    const words = right ? correct!.text.replace(/[.,!?;:„“"”]/g, " ").split(/\s+/).filter(Boolean) : [question.tokens[0]!];
    for (const word of words) await tiles.getByRole("button", { name: word, exact: true, disabled: false }).first().click();
  } else {
    const wrong = "zzz";
    await page.getByRole("main").getByRole("textbox").fill(right ? correct!.text : wrong);
  }
  return "answered";
}

async function match(page: Page, exercise: PlayerExercise, keys: Key[]) {
  // The player moves on to the next open question after each pick.
  const options = page.getByRole("group", { name: "ვარიანტები" });
  for (const q of exercise.questions) {
    await options.getByRole("button", { name: keys.find((k) => k.questionId === q.id && k.isCorrect)!.text, exact: true }).click();
  }
}

/** Works through a whole session by clicking, giving wrong answers to the first `mistakes` questions that allow it. */
export async function playThrough(page: Page, session: PlayerSession, mistakes = 0, onMistake?: () => Promise<void>) {
  const ids = session.exercises.flatMap((e) => e.questions.map((q) => q.id));
  const keys = await query<Key>(`SELECT "questionId", id, text, "isCorrect" FROM "Answer" WHERE "questionId" = ANY($1) ORDER BY "order"`, [ids]);
  const isTest = session.mode === "TEST";
  const button = (name: RegExp) => page.getByRole("main").getByRole("button", { name });
  const steps = session.exercises.flatMap((e) => (e.type.startsWith("MATCH_") ? [[e, -1] as const] : e.questions.map((_, i) => [e, i] as const)));
  let left = mistakes;
  const missed: typeof steps = [];
  // Missed questions come round again at the end.
  for (let position = 0; position < steps.length + missed.length; position++) {
    const [exercise, index] = steps[position] ?? missed[position - steps.length]!;
    await expect(page.getByText(`${position + 1} / ${steps.length + missed.length}`, { exact: true })).toBeAttached();
    let outcome = "answered";
    let right = true;
    if (index < 0) await match(page, exercise, keys);
    else {
      right = left <= 0;
      outcome = await answer(page, exercise, index, keys, right);
      if (outcome === "answered" && !right) left--;
    }
    if (isTest) {
      if (outcome === "answered") await button(/^(შემდეგი|დასრულება)$/).click();
      continue;
    }
    if (outcome === "answered") {
      await button(/^შემოწმება$/).click();
      if (index >= 0) await expect(page.getByRole("status").filter({ hasText: right ? "სწორია!" : "არასწორია" })).toBeVisible();
      if (!right) {
        await expect(page.getByText("სწორი პასუხი:")).toBeVisible();
        await onMistake?.();
        if (!["WRITE_PARAGRAPH", "SPEAKING_QUESTION"].includes(exercise.type)) missed.push([exercise, index]);
      }
    }
    await button(/^(გაგრძელება|დასრულება)$/).click();
  }
  await page.waitForURL("**/results/*");
}
