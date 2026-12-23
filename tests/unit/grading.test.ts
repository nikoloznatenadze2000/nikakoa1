import { describe, expect, it } from "vitest";
import { countWords, gradeAnswer, normalizeAnswer, speechSimilarity } from "@/lib/grading";

const question = (answers: [string, boolean][], extra = {}) => ({ prompt: "", explanationKa: "ახსნა", minWords: null, answers: answers.map(([text, isCorrect], i) => ({ id: `a${i}`, text, isCorrect })), ...extra });

describe("normalizeAnswer", () => {
  it.each([
    ["  I'm   HAPPY! ", "i am happy"],
    ["She doesn’t know.", "she does not know"],
    ["We can't, won't", "we cannot will not"],
    ["Ana's book", "ana's book"],
    ["მე, ბედნიერი ვარ!", "მე ბედნიერი ვარ"],
  ])("%s", (input, expected) => expect(normalizeAnswer(input)).toBe(expected));
});

describe("gradeAnswer", () => {
  it("accepts any listed wording and ignores case, punctuation and contractions", () => {
    const q = question([["I am from Georgia.", true], ["I come from Georgia.", true]]);
    expect(gradeAnswer("TRANSLATE_TO_TARGET", q, "i'm from georgia").isCorrect).toBe(true);
    expect(gradeAnswer("TRANSLATE_TO_TARGET", q, "I come from Georgia").isCorrect).toBe(true);
    expect(gradeAnswer("TRANSLATE_TO_TARGET", q, "I from Georgia")).toMatchObject({ isCorrect: false, score: 0, correctAnswer: "I am from Georgia.", feedbackKa: "ახსნა" });
  });

  it("reads 'd as would only where had is impossible, and ignores accents", () => {
    const right = (answer: string, response: string) => gradeAnswer("TRANSLATE_TO_TARGET", question([[answer, true]]), response).isCorrect;
    expect(right("I would like a coffee, please.", "I'd like a coffee please")).toBe(true);
    expect(right("I had finished.", "I would finished")).toBe(false);
    expect(normalizeAnswer("I'd finished")).toBe("i'd finished");
    expect(right("This is the best café in the city.", "This is the best cafe in the city")).toBe(true);
  });

  it("grades a choice by option id", () => {
    const q = question([["am", true], ["is", false]]);
    expect(gradeAnswer("MULTIPLE_CHOICE", q, "a0").isCorrect).toBe(true);
    expect(gradeAnswer("MULTIPLE_CHOICE", q, "a1").isCorrect).toBe(false);
  });

  it("never accepts an empty answer", () => {
    expect(gradeAnswer("FILL_BLANK", question([["is", true]]), "").isCorrect).toBe(false);
    expect(gradeAnswer("PRONUNCIATION", question([], { prompt: "Hello there" }), "").score).toBe(0);
  });

  it("scores pronunciation by the share of words recognised", () => {
    const q = question([], { prompt: "We have a small house." });
    expect(gradeAnswer("PRONUNCIATION", q, "we have a small house")).toMatchObject({ isCorrect: true, score: 100 });
    expect(gradeAnswer("PRONUNCIATION", q, "we have a small mouse")).toMatchObject({ isCorrect: true, score: 80 });
    expect(gradeAnswer("PRONUNCIATION", q, "good morning").isCorrect).toBe(false);
  });

  it("without AI, open answers are checked for length only and the feedback says so", () => {
    const q = question([["Sample", true]], { minWords: 6 });
    expect(gradeAnswer("WRITE_PARAGRAPH", q, "too short").isCorrect).toBe(false);
    expect(gradeAnswer("WRITE_PARAGRAPH", q, "word word word word word word word").isCorrect).toBe(false);
    const ok = gradeAnswer("WRITE_PARAGRAPH", q, "My brother has a big garden here");
    expect(ok.isCorrect).toBe(true);
    expect(ok.feedbackKa).toContain("არ შემოწმებულა");
  });
});

it("extra words lower the speech score", () => expect(speechSimilarity("hello", "hello one two three")).toBe(25));
it("counts words, not dashes", () => expect(countWords("one - two, სამი")).toBe(3));
