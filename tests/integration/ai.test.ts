import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { CurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { startClaudeStub, type StubRequest } from "../support/claude-stub";
import { createLearner, removeLearners } from "../support/learner";

let stub: Awaited<ReturnType<typeof startClaudeStub>>;
let respond: (request: StubRequest, fields: string[]) => { status?: number; body?: unknown; stop_reason?: string };
let user: CurrentUser;
let ai: {
  speaking: typeof import("@/server/services/speaking");
  writing: typeof import("@/server/services/writing");
  practice: typeof import("@/server/services/ai-practice");
  usage: typeof import("@/server/services/usage");
  learning: typeof import("@/server/services/learning");
};

beforeAll(async () => {
  stub = await startClaudeStub((request) => respond(request, Object.keys(request.output_config.format.schema.properties)));
  process.env.ANTHROPIC_BASE_URL = stub.url;
  process.env.ANTHROPIC_API_KEY = "test-key";
  vi.resetModules();
  ai = {
    speaking: await import("@/server/services/speaking"),
    writing: await import("@/server/services/writing"),
    practice: await import("@/server/services/ai-practice"),
    usage: await import("@/server/services/usage"),
    learning: await import("@/server/services/learning"),
  };
});
beforeEach(async () => {
  user = await createLearner({ level: "A2" });
  stub.requests.length = 0;
});
afterAll(async () => {
  await stub.close();
  await removeLearners();
});

const used = async (key: "aiSession" | "aiMessage" | "aiReview") => (await ai.usage.usageToday(user, key)).used;

describe("speaking tutor", () => {
  it("runs a conversation with corrections and ends with a report", async () => {
    respond = (_, fields) => {
      if (fields.includes("overall")) return { body: { overall: 140, grammar: 62.4, vocabulary: 70, fluency: 71, interaction: 80, cefr: "A2", summaryKa: "კარგი საუბარი", strengthsKa: ["სიტყვები"], improveKa: ["დრო"], phrases: [{ en: "Can I have…", ka: "შეიძლება…" }] } };
      if (fields.includes("corrections")) return { body: { reply: "Nice! What did you buy?", corrections: [{ original: "I go yesterday", corrected: "I went yesterday", kind: "grammar", explanationKa: "yesterday ითხოვს წარსულ დროს" }], betterPhrase: null, helpKa: null, pronunciation: [{ word: "ship", ipa: "ʃɪp", heardAs: "sheep", tipKa: "ხმოვანი მოკლეა." }] } };
      return { body: { reply: "Hello! How are you?" } };
    };
    const { id } = await ai.speaking.startSpeaking(user, { mode: "FREE", topic: "shopping" });
    const turn = await ai.speaking.speakTurn(user, id, { text: "I go yesterday to sheep", spoken: true, live: true, weak: [{ word: "sheep", score: 41, weakSounds: ["ih"] }] });
    expect(turn.feedback.corrections[0]!.corrected).toBe("I went yesterday");
    expect(turn.feedback.pronunciation).toMatchObject([{ word: "ship", heardAs: "sheep" }]);
    const spoken = stub.requests.at(-1)!;
    expect(spoken.system).toContain("live video call");
    expect(JSON.stringify(spoken.messages.at(-1))).toContain("sheep: 41/100");
    // Scores help with one reply; they are not kept as the learner's words.
    expect((await db.speakingMessage.findFirstOrThrow({ where: { sessionId: id, role: "USER" } })).text).toBe("I go yesterday to sheep");
    await expect(ai.speaking.finishSpeaking(user, id)).rejects.toMatchObject({ status: 400 });
    await ai.speaking.speakTurn(user, id, { text: "I bought a coat", spoken: false });
    const last = stub.requests.at(-1)!;
    expect(last.system).toContain("CEFR level A2");
    expect(last.system).not.toContain("speech recogniser");
    expect(Object.keys(last.output_config.format.schema.properties)).not.toContain("pronunciation");
    expect(last.messages.map((m) => m.role)).toEqual(["user", "assistant", "user", "assistant", "user"]);

    // Georgian is a question to the tutor, not English to be judged.
    await ai.speaking.speakTurn(user, id, { text: "ვერ გავიგე, რა მკითხე?", spoken: true, live: true });
    const asked = stub.requests.at(-1)!;
    expect(asked.system).not.toContain("speech recogniser");
    expect(Object.keys(asked.output_config.format.schema.properties)).toContain("helpKa");

    await ai.speaking.finishSpeaking(user, id);
    const saved = await db.speakingSession.findUniqueOrThrow({ where: { id } });
    expect(saved.overall).toBe(100);
    expect(saved.report).toMatchObject({ grammar: 62, cefr: "A2" });
    await expect(ai.speaking.speakTurn(user, id, { text: "more", spoken: false })).rejects.toMatchObject({ status: 409 });
    expect((await db.userProfile.findUniqueOrThrow({ where: { userId: user.id } })).xp).toBeGreaterThan(0);
  });

  it("keeps conversations private and enforces the daily allowance", async () => {
    respond = () => ({ body: { reply: "Hi?" } });
    const { id } = await ai.speaking.startSpeaking(user, { mode: "FREE", topic: "x" });
    await expect(ai.speaking.speakTurn(await createLearner(), id, { text: "hi", spoken: false })).rejects.toMatchObject({ status: 404 });
    await ai.speaking.startSpeaking(user, { mode: "FREE", topic: "x" });
    await expect(ai.speaking.startSpeaking(user, { mode: "FREE", topic: "x" })).rejects.toMatchObject({ status: 402 });
  });

  it.each([
    ["a refusal", { body: { reply: "" }, stop_reason: "refusal" }],
    ["a cut-off reply", { body: { reply: "Hi" }, stop_reason: "max_tokens" }],
    ["a reply of the wrong shape", { body: { nope: 1 } }],
    ["a rejected key", { status: 401 }],
  ])("turns %s into a readable message and gives the use back", async (_, result) => {
    respond = () => result;
    await expect(ai.speaking.startSpeaking(user, { mode: "FREE", topic: "x" })).rejects.toMatchObject({ status: 503, message: expect.stringMatching(/[ა-ჰ]/) });
    expect(await used("aiSession")).toBe(0);
    expect(await db.speakingSession.count({ where: { userId: user.id } })).toBe(0);
  });
});

describe("writing", () => {
  const scores = { grammar: 70, vocabulary: 71, structure: 72, spelling: 73, clarity: 74, naturalness: 75 };
  const feedback = { scores, overall: 72, cefr: "A2", corrected: "c", improved: "i", summaryKa: "ს", levelKa: "დ", errors: [], tipsKa: ["რ"] };
  const text = "Last weekend I went to the mountains with my family. We walked a lot and ate good food near the river. The best moment was the evening.";

  it("saves the text before asking for feedback, so a failure loses nothing", async () => {
    const prompt = await db.writingPrompt.findFirstOrThrow({ where: { cefr: "A2", kind: "PARAGRAPH" } });
    await expect(ai.writing.submitWriting(user, { promptId: prompt.id, text: "Too short." })).rejects.toMatchObject({ status: 400 });
    const { id } = await ai.writing.submitWriting(user, { promptId: prompt.id, text });
    respond = () => ({ status: 401 });
    await expect(ai.writing.evaluateWriting(user, id)).rejects.toMatchObject({ status: 503 });
    expect((await db.writingSubmission.findUniqueOrThrow({ where: { id } })).text).toBe(text);
    expect(await used("aiReview")).toBe(0);

    respond = () => ({ body: feedback });
    await ai.writing.evaluateWriting(user, id);
    await ai.writing.evaluateWriting(user, id);
    expect(await db.writingSubmission.findUniqueOrThrow({ where: { id } })).toMatchObject({ score: 72, cefr: "A2" });
    expect(await used("aiReview")).toBe(1);
    expect(await db.xpEvent.count({ where: { userId: user.id, reason: "writing" } })).toBe(1);
  });
});

describe("personal practice", () => {
  it("creates playable exercises only this learner can start", async () => {
    respond = () => ({
      body: {
        items: [
          { type: "FILL_BLANK", prompt: "She ___ tea.", promptKa: "ის ჩაის სვამს.", correct: "drinks", wrong: [], explanationKa: "-s" },
          { type: "MULTIPLE_CHOICE", prompt: "They ___ here.", promptKa: "ისინი აქ არიან.", correct: "are", wrong: ["is", "am"], explanationKa: "are" },
          { type: "MULTIPLE_CHOICE", prompt: "broken", promptKa: "x", correct: "x", wrong: [], explanationKa: "" },
        ],
      },
    });
    await ai.practice.generatePractice(user);
    const session = await ai.learning.startSession(user, { kind: "AI_PRACTICE" });
    expect(session.exercises).toHaveLength(2);
    await expect(ai.learning.startSession(await createLearner(), { kind: "AI_PRACTICE" })).rejects.toMatchObject({ status: 404 });
  });
});
