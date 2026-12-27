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
  stub = await startClaudeStub(({ output_config, messages }) => {
    const fields = Object.keys(output_config.format.schema.properties);
    if (fields.includes("interaction")) return { body: { overall: 81, grammar: 70, vocabulary: 80, fluency: 85, interaction: 90, cefr: "A2", summaryKa: "კარგად ისაუბრე.", strengthsKa: ["სრული წინადადებები"], improveKa: ["წარსული დრო"], phrases: [{ en: "I'd like a coffee.", ka: "ყავა მინდა." }] } };
    if (fields.includes("corrections") && /[ა-ჰ]/.test(JSON.stringify(messages.at(-1)))) return { body: { reply: "What did you buy?", corrections: [], betterPhrase: null, helpKa: "გკითხე, რა იყიდე." } };
    if (fields.includes("corrections")) return { body: { reply: "Nice! What did you buy?", corrections: [{ original: "I go yesterday", corrected: "I went yesterday", kind: "grammar", explanationKa: "yesterday წარსულ დროს ითხოვს." }], betterPhrase: null, helpKa: null, pronunciation: [{ word: "ship", ipa: "ʃɪp", heardAs: "sheep", tipKa: "ხმოვანი მოკლე და მოდუნებულია." }] } };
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
  await page.waitForURL("**/speaking/*/live");
  await page.getByRole("link", { name: "წერით გაგრძელება" }).click();
  await expect(page.getByText("Hello! What would you like to order?")).toBeVisible();

  await page.getByRole("button", { name: "შეუფერებელი პასუხია" }).click();
  await expect(page.getByRole("button", { name: "შეტყობინება გაგზავნილია" })).toBeDisabled();
  await expect(page.getByText("გმადლობთ. ამ პასუხს შევამოწმებთ.")).toBeVisible();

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

test("a live talk without buttons: the tutor listens, corrects a word and hears it again", async ({ page }) => {
  const errors = watchErrors(page);
  // Two phrases, then the practised word, then silence. The page itself decides when each one is over.
  await page.addInitScript(() => {
    const phrases = ["I go yesterday by sheep", "ship", "It was big"];
    class FakeRecognition {
      lang = "";
      onresult: (e: object) => void = () => {};
      onend: () => void = () => {};
      start() {
        const phrase = this.lang === "ka-GE" ? "რა მკითხე?" : phrases.shift();
        if (phrase) setTimeout(() => this.onresult({ results: [Object.assign([{ transcript: phrase }], { isFinal: true })] }), 700);
      }
      stop() {
        setTimeout(() => this.onend(), 10);
      }
      abort() {
        this.stop();
      }
    }
    class FakeUtterance {
      onend?: () => void;
      voice?: { name: string };
      constructor(readonly text: string) {}
    }
    const said: string[] = [];
    const speakers = new Set<string>();
    const voices = [{ name: "Microsoft David", lang: "en-US" }, { name: "Microsoft Zira", lang: "en-US" }];
    Object.assign(window, { said, speakers, webkitSpeechRecognition: FakeRecognition, SpeechRecognition: FakeRecognition, SpeechSynthesisUtterance: FakeUtterance });
    let timer = 0;
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => voices, cancel: () => clearTimeout(timer), speak: (u: FakeUtterance) => { said.push(u.text); speakers.add(u.voice!.name); timer = window.setTimeout(() => u.onend?.(), 1500); } } });
  });
  await register(page);
  await page.goto("/speaking");
  await page.getByRole("button", { name: /კაფეში/ }).click();
  await page.waitForURL("**/speaking/*/live");
  await expect(page.getByRole("radio", { name: "ემა" })).toBeChecked();
  await page.getByRole("radio", { name: "ლუსი" }).check({ force: true });
  await page.reload();
  await expect(page.getByRole("radio", { name: "ლუსი" })).toBeChecked();
  if (process.env.E2E_SHOTS) await page.screenshot({ path: `${process.env.E2E_SHOTS}/tutors.png` });
  await page.getByRole("button", { name: "საუბრის დაწყება" }).click();
  await expect(page.getByRole("status").filter({ hasText: "რეპეტიტორი ლაპარაკობს" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "გისმენ" })).toBeVisible();
  await expect(page.getByText("ხმოვანი მოკლე და მოდუნებულია.")).toBeVisible();
  await expect(page.getByText("Nice! What did you buy?")).toBeVisible();
  if (process.env.E2E_SHOTS) await page.screenshot({ path: `${process.env.E2E_SHOTS}/live-desktop.png` });

  await page.getByRole("button", { name: "მოუსმინე და გაიმეორე: ship" }).click();
  await expect(page.getByText("სწორად თქვი!")).toBeVisible();
  // As a sent message: until then the words are only a caption, and asking something else drops them.
  await expect(page.getByText("შენ თქვი").locator("..").getByText("It was big")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { said: string[] }).said.slice(0, 3))).toEqual(["Hello! What would you like to order?", "Nice! What did you buy?", "ship"]);
  expect(await page.evaluate(() => [...(window as unknown as { speakers: Set<string> }).speakers])).toEqual(["Microsoft Zira"]);

  await page.getByRole("button", { name: "ვიკითხავ ქართულად" }).click();
  await expect(page.getByText("რა მკითხე?", { exact: true })).toBeVisible();
  await expect(page.getByText("გკითხე, რა იყიდე.")).toBeVisible();
  await page.getByRole("button", { name: "ვერ გავიგე" }).click();
  await expect(page.getByText("ვერ გავიგე. ქართულად ამიხსენი, რა მკითხე.")).toBeVisible();
  await expect(page.getByText("გკითხე, რა იყიდე.")).toBeVisible();
  if (process.env.E2E_SHOTS) await page.screenshot({ path: `${process.env.E2E_SHOTS}/live-georgian.png` });
  if (process.env.E2E_SHOTS) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${process.env.E2E_SHOTS}/live-phone.png`, fullPage: true });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(stub.requests.at(-1)!.system).toContain("You are Lucy,");
  await page.getByRole("button", { name: "დასრულება და შეფასება" }).click();
  await expect(page.getByRole("heading", { name: "რაზე იმუშაო" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the page may reach the video service: the tutor's words go over https, the call over wss", async ({ page }) => {
  await page.route("https://connect.anam.ai/**", (r) => r.fulfill({ headers: { "access-control-allow-origin": "*" }, json: {} }));
  await page.routeWebSocket("wss://connect.anam.ai/**", () => {});
  await page.goto("/login");
  const blocked = await page.evaluate(async () => {
    const found: string[] = [];
    document.addEventListener("securitypolicyviolation", (e) => found.push(e.blockedURI));
    await fetch("https://connect.anam.ai/talk", { method: "POST" }).catch(() => {});
    try {
      new WebSocket("wss://connect.anam.ai/ws");
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
    return found;
  });
  expect(blocked).toEqual([]);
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
