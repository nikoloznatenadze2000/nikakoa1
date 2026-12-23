import { describe, expect, it } from "vitest";
import type { Cefr } from "@/generated/prisma/enums";
import { CEFR_ORDER } from "@/lib/labels";
import { afterStep, FIRST_LEVEL, pickQuestions, PLACEMENT, STEP_QUESTIONS } from "@/lib/placement";

/** Takes the test as a learner who answers everything up to `knows` and nothing above it. */
function take(knows: Cefr | null) {
  let level: Cefr = FIRST_LEVEL;
  for (let asked = STEP_QUESTIONS; ; asked += STEP_QUESTIONS) {
    const knowsIt = knows !== null && CEFR_ORDER.indexOf(level) <= CEFR_ORDER.indexOf(knows);
    const next = afterStep(level, knowsIt ? STEP_QUESTIONS : 0);
    if (next.done) return { level: next.level, asked };
    level = next.level;
  }
}

describe("placement test", () => {
  it.each([[null, "A1", 6], ["A1", "A2", 6], ["A2", "B1", 6], ["B1", "B2", 9], ["B2", "C1", 12], ["C1", "C2", 15], ["C2", "C2", 15]] as const)(
    "a learner who knows %s starts at %s after %i questions",
    (knows, level, asked) => expect(take(knows)).toEqual({ level, asked }),
  );
  it("forgives one slip in a step but not two", () => {
    expect(afterStep("B1", 2)).toEqual({ level: "B2", done: false });
    expect(afterStep("B1", 1)).toEqual({ level: "B1", done: true });
  });
  it("offers four different options with the right one among them", () => {
    for (const level of CEFR_ORDER) {
      expect(new Set(PLACEMENT[level].map((q) => q.prompt)).size).toBe(PLACEMENT[level].length);
      for (const q of PLACEMENT[level]) expect(new Set([q.right, ...q.wrong]).size, q.prompt).toBe(4);
      const picked = pickQuestions(level);
      expect(picked).toHaveLength(STEP_QUESTIONS);
      for (const q of picked) expect(q.options).toContain(q.right);
    }
  });
});
