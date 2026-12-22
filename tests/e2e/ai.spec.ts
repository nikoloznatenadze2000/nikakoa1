import { spawn, type ChildProcess } from "node:child_process";
import { expect, test } from "@playwright/test";
import { startClaudeStub } from "../support/claude-stub";
import { register, removeE2eUsers, watchErrors } from "./support";

// A second copy of the site that talks to a stand-in for Claude. It checks our screens, not the model's answers.
const PORT = Number(process.env.E2E_PORT ?? 3100) + 1;
test.use({ baseURL: `http://localhost:${PORT}` });

const scores = { grammar: 70, vocabulary: 71, structure: 72, spelling: 73, clarity: 74, naturalness: 75 };
let stub: Awaited<ReturnType<typeof startClaudeStub>>;
let site: ChildProcess;

test.beforeAll(async () => {
  stub = await startClaudeStub(({ output_config }) => {
    const fields = Object.keys(output_config.format.schema.properties);
    if (fields.includes("interaction")) return { body: { overall: 81, grammar: 70, vocabulary: 80, fluency: 85, interaction: 90, cefr: "A2", summaryKa: "კარგად ისაუბრე.", strengthsKa: ["სრული წინადადებები"], improveKa: ["წარსული დრო"], phrases: [{ en: "I'd like a coffee.", ka: "ყავა მინდა." }] } };
    if (fields.includes("corrections")) return { body: { reply: "Nice! What did you buy?", corrections: [{ original: "I go yesterday", corrected: "I went yesterday", kind: "grammar", explanationKa: "yesterday წარსულ დროს ითხოვს." }], betterPhrase: null } };
    if (fields.includes("corrected")) return { body: { scores, overall: 72, cefr: "A2", corrected: "I get up at seven.", improved: "I usually get up at seven.", summaryKa: "ტექსტი გასაგებია.", levelKa: "ეს A2 დონეა.", errors: [{ kind: "grammar", original: "I gets", corrected: "I get", explanationKa: "I-სთან -s არ იწერება." }], tipsKa: ["გამოიყენე usually"] } };
    return { body: { reply: "Hello! What would you like to order?" } };
  });
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://linguapro:linguapro@localhost:5432/linguapro_test";
  site = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { stdio: "ignore", env: { ...process.env, DATABASE_URL: url, APP_URL: `http://localhost:${PORT}`, ANTHROPIC_API_KEY: "test-key", ANTHROPIC_BASE_URL: stub.url, STORAGE_DRIVER: "local", STORAGE_DIR: "./storage/audio" } });
  await expect.poll(() => fetch(`http://localhost:${PORT}/api/health`).then((r) => r.status, () => 0), { timeout: 20_000 }).toBe(200);
});
test.afterAll(async () => {
  site?.kill();
  await stub?.close();
  await removeE2eUsers();
});

test("a conversation by voice and by typing, corrections, then the report", async ({ page }) => {
  const errors = watchErrors(page);
  // Headless Chrome has no speech service, so a fixed phrase stands in for the microphone.
  await page.addInitScript(() => {
    class FakeRecognition {
      onresult: (e: object) => void = () => {};
      onend: () => void = () => {};
      start() {
        setTimeout(() => this.onresult({ results: [Object.assign([{ transcript: "I go yesterday to the shop" }], { isFinal: true })] }), 50);
      }
      stop() {
        setTimeout(() => this.onend(), 10);
      }
      abort() {}
    }
    Object.assign(window, { webkitSpeechRecognition: FakeRecognition, SpeechRecognition: FakeRecognition });
  });
  await register(page);
  await page.goto("/speaking");
  await page.getByRole("button", { name: /კაფეში/ }).click();
  await page.waitForURL("**/speaking/*");
  await expect(page.getByText("Hello! What would you like to order?")).toBeVisible();

  const finish = page.getByRole("button", { name: "დასრულება და შეფასება" });
  await expect(finish).toBeDisabled();
  await page.getByRole("button", { name: "ილაპარაკე" }).click();
  await expect(page.getByRole("status").filter({ hasText: "I go yesterday to the shop" })).toBeVisible();
  await page.getByRole("button", { name: "დაასრულე და გაგზავნე" }).click();
  await expect(page.getByText("I went yesterday")).toBeVisible();
  await expect(page.getByText("yesterday წარსულ დროს ითხოვს.")).toBeVisible();

  await page.getByLabel("შენი პასუხი").fill("I bought a coffee.");
  await page.getByRole("button", { name: "გაგზავნა" }).click();
  await expect(page.getByText("Nice! What did you buy?")).toHaveCount(2);
  await finish.click();
  await expect(page.getByRole("heading", { name: "რაზე იმუშაო" })).toBeVisible();
  await expect(page.getByText("I'd like a coffee.")).toBeVisible();
  if (process.env.E2E_SHOTS) await page.screenshot({ path: `${process.env.E2E_SHOTS}/speaking-report.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test("a text gets a score, a corrected version and explanations", async ({ page }) => {
  await register(page);
  await page.goto("/writing");
  await page.getByRole("link", { name: /ჩემი დილა/ }).click();
  await page.getByLabel("შენი ტექსტი").fill("I gets up at seven. I drink coffee and I read the news. Then I walk to work with my friend.");
  await page.getByRole("button", { name: "გაგზავნა" }).click();
  await page.waitForURL("**/writing/result/*");
  await expect(page.getByText("I usually get up at seven.")).toBeVisible();
  await expect(page.getByText("I-სთან -s არ იწერება.")).toBeVisible();
  if (process.env.E2E_SHOTS) await page.screenshot({ path: `${process.env.E2E_SHOTS}/writing-result.png`, fullPage: true });
});
