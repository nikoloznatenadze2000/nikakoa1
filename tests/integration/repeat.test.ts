import { afterAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { sentencesToRepeat } from "@/server/services/repeat";
import { createLearner, removeLearners } from "../support/learner";

afterAll(removeLearners);

describe("sentences to repeat", () => {
  it("come with recordings from the learner's level, within the plan", async () => {
    const { cefr, sentences } = await sentencesToRepeat(await createLearner({ level: "A2" }));
    expect(cefr).toBe("A2");
    expect(sentences).toHaveLength(8);
    expect(new Set(sentences.map((s) => s.text)).size).toBe(8);
    for (const s of sentences) {
      expect(s.audioUrl).toMatch(/^\/api\/audio\/.+/);
      expect(await db.question.count({ where: { id: s.id, exercise: { lesson: { unit: { level: { cefr: "A2" } } } } } })).toBe(1);
    }
    expect((await sentencesToRepeat(await createLearner({ level: "C1" }))).cefr).toBe("B1");
    expect((await sentencesToRepeat(await createLearner({ level: "C1", tier: "PREMIUM" }))).cefr).toBe("C1");
  });
});
