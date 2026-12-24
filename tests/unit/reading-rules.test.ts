import { describe, expect, it } from "vitest";
import { READING_RULES, RULE_GROUPS, ruleClip, ruleTexts } from "../../content/reading-rules";
import { HARD_SOUNDS } from "../../content/hard-sounds";
import { ruleQuestions } from "@/lib/rule-practice";

const TOPICS = [...READING_RULES, ...HARD_SOUNDS];

describe("reading rules and hard sounds", () => {
  it("has unique addresses and no empty group", () => {
    expect(new Set(READING_RULES.map((t) => t.slug)).size).toBe(READING_RULES.length);
    expect(new Set(HARD_SOUNDS.map((t) => t.slug)).size).toBe(HARD_SOUNDS.length);
    for (const g of RULE_GROUPS) expect(READING_RULES.some((t) => t.group === g.key), g.key).toBe(true);
  });

  it("closes every mark, translates every example and never records the marks", () => {
    for (const t of TOPICS) {
      for (const [marked, ka] of [...t.sounds.flatMap((s) => s.words), ...t.sentences]) {
        expect(marked.replace(/\[[^[\]]+\]/g, ""), marked).not.toMatch(/[[\]]/);
        expect(ka, marked).toMatch(/[ა-ჰ\d]/);
      }
      for (const text of ruleTexts(t)) expect(text).toMatch(/^[A-Za-z0-9 ,.:?'-]+$/);
    }
  });

  it("describes one sound the same way throughout a topic", () => {
    for (const t of TOPICS) for (const s of t.sounds) if (s.ipa) expect(new Set(t.sounds.filter((o) => o.ipa === s.ipa).map((o) => o.ka)).size, `${t.slug} ${s.ipa}`).toBe(1);
  });

  it("corrects the voice only where the accent needs it", () => {
    expect(ruleClip("glass", "GB").lines[0]!.say).toEqual({ glass: "ɡlˈɑːs" });
    expect(ruleClip("glass", "US").lines[0]!.say).toBeUndefined();
  });

  it("asks answerable questions with one right option", () => {
    for (const t of TOPICS) for (let round = 0; round < 20; round++) {
      const questions = ruleQuestions(t);
      expect(questions.length, t.slug).toBeGreaterThanOrEqual(4);
      for (const q of questions) {
        expect(q.options.filter((o) => o === q.answer), t.slug).toHaveLength(1);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThan(1);
      }
    }
  });
});
