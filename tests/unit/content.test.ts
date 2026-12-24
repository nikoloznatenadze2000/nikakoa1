import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GOALS } from "@/lib/goals";
import { allClips, BUILT, DICTIONARY, SKILL_TESTS } from "../../content";
import { buildFilm, buildGrammar, buildListening, buildReading, type ExerciseSeed } from "../../content/build";
import { FILMS } from "../../content/films";
import { GLOSSARY } from "../../content/glossary";
import { GRAMMAR } from "../../content/grammar";
import { LISTENING } from "../../content/listening";
import { CATEGORIES } from "../../content/meta";
import { OUTLINE } from "../../content/outline";
import { READINGS } from "../../content/readings";
import { MORE_READINGS } from "../../content/texts";
import { LIBRARY_WORDS } from "../../content/words";
import { exerciseProblem } from "@/lib/admin/exercise-rules";
import { pairSentences, plain, toPieces } from "@/lib/gloss";
import { gradeAnswer } from "@/lib/grading";

const lessons = BUILT.flatMap((l) => l.units.flatMap((u) => u.lessons));
const everything: ExerciseSeed[] = [
  ...lessons.flat(),
  ...BUILT.flatMap((l) => [...l.units.flatMap((u) => u.exam.exercises), ...l.exam.exercises]),
  ...SKILL_TESTS.flatMap((t) => t.exercises),
  ...GRAMMAR.flatMap(buildGrammar),
  ...LISTENING.map(buildListening),
  ...READINGS.map(buildReading),
  ...FILMS.map(buildFilm),
];

describe("shipped content", () => {
  it("explains every word of the texts and scenes, names aside", () => {
    const texts = [...READINGS.map((r) => r.body), ...LISTENING.map((l) => l.transcript), ...FILMS.flatMap((f) => f.lines.map((l) => l[2]))];
    const unknown = texts.flatMap((t) => toPieces(t, (k) => GLOSSARY.has(k)).filter((p) => p.isWord && !p.key).map((p) => p.text));
    // Names stay in capitals; the rest are sounds and words cut off by the speaker.
    expect(unknown.filter((w) => !/^[A-Z]/.test(w) && !["by-"].includes(plain(w)))).toEqual([]);
    for (const [key, ka] of GLOSSARY) expect(ka, key).toMatch(/[ა-ჰ]/);
  });

  it("explains names too, and translates sentence by sentence, in the texts added later", () => {
    for (const r of MORE_READINGS) {
      expect(toPieces(r.body, (k) => GLOSSARY.has(k)).filter((p) => p.isWord && !p.key).map((p) => p.text), r.slug).toEqual([]);
      const translations = r.bodyKa.split(/\n+/);
      for (const [i, p] of r.body.split(/\n+/).entries()) {
        const pairs = pairSentences(p, translations[i]!);
        if (pairs.length === 1) expect(p.match(/[.!?]+["”]*\s/g), `${r.slug}, paragraph ${i + 1}`).toBeNull();
      }
    }
  });

  it("has a video, a poster and orderly subtitles for every scene", () => {
    for (const f of FILMS) {
      for (const ending of ["mp4", "jpg"]) expect(existsSync(`public/films/${f.slug}.${ending}`), f.slug).toBe(true);
      f.lines.forEach(([start, end, , ka], i) => {
        expect(end, f.slug).toBeGreaterThan(start);
        expect(start, f.slug).toBeGreaterThanOrEqual(f.lines[i - 1]?.[1] ?? 0);
        expect(ka).toMatch(/[ა-ჰ]/);
      });
    }
  });

  it("has ten units of five lessons on every level", () => {
    for (const level of BUILT) expect(level.units.map((u) => u.lessons.length)).toEqual(Array(10).fill(5));
    for (const units of Object.values(OUTLINE)) expect(units.map((u) => u.lessons.length)).toEqual(Array(10).fill(5));
  });

  it("uses all fifteen exercise types in every unit", () => {
    for (const level of BUILT) for (const u of level.units) expect(new Set(u.lessons.flat().map((e) => e.type)).size, u.unit.en).toBe(15);
  });

  it("passes the same rules editors have to follow", () => {
    for (const e of everything) {
      const problem = exerciseProblem({
        type: e.type, passage: e.passage ?? null, hasAudio: Boolean(e.audio) || e.type === "LISTEN_SELECT",
        questions: e.questions.map((q) => ({ prompt: q.prompt, emoji: q.emoji ?? null, imageUrl: null, minWords: q.minWords ?? null, answers: [...q.right.map((text) => ({ text, isCorrect: true })), ...(q.wrong ?? []).map((text) => ({ text, isCorrect: false }))] })),
      });
      expect(problem, `${e.type}: ${JSON.stringify(e.questions[0])}`).toBeNull();
    }
  });

  it("marks its own answer key as correct", () => {
    for (const e of everything) for (const q of e.questions) {
      const answers = [...q.right.map((text) => ({ id: text, text, isCorrect: true })), ...(q.wrong ?? []).map((text) => ({ id: text, text, isCorrect: false }))];
      const gradable = { prompt: q.prompt, explanationKa: "", minWords: q.minWords ?? null, answers };
      expect(gradeAnswer(e.type, gradable, e.type === "PRONUNCIATION" ? q.prompt : q.right[0]!).isCorrect, q.right[0]).toBe(true);
    }
  });

  it("covers every grammar topic, reading level and vocabulary category", () => {
    expect(GRAMMAR).toHaveLength(22);
    expect(new Set(READINGS.map((r) => r.cefr)).size).toBe(6);
    expect(new Set(READINGS.map((r) => r.kind)).size).toBe(6);
    expect(new Set(LISTENING.map((r) => r.kind)).size).toBe(6);
    const used = new Set(DICTIONARY.map((d) => d.category));
    for (const [slug] of CATEGORIES) expect(used.has(slug), slug).toBe(true);
  });

  it("lists every topic word once, complete and in both languages", () => {
    const words = LIBRARY_WORDS.map(([, , w]) => w);
    expect(new Set(words.map((w) => w[0].toLowerCase())).size).toBe(words.length);
    const topics = new Set(CATEGORIES.map(([slug]) => slug));
    for (const [category] of LIBRARY_WORDS) expect(topics.has(category), category).toBe(true);
    for (const [word, ka, part, ipa, , definition, example, exampleKa] of words) {
      for (const english of [word, part, ipa, definition, example]) expect(english, word).toMatch(/^[^ა-ჰ]+$/);
      for (const georgian of [ka, exampleKa]) expect(georgian, word).toMatch(/^[^a-z]*[ა-ჰ][^a-z]*$/i);
    }
  });

  it("keeps translations aligned with the original, line by line", () => {
    for (const r of READINGS) expect(r.bodyKa.split(/\n+/).length, r.slug).toBe(r.body.split(/\n+/).length);
    for (const l of LISTENING) expect(l.transcriptKa.split("\n").length, l.slug).toBe(l.transcript.split("\n").length);
  });

  it("highlights only words that are in the dictionary", () => {
    const known = new Set(DICTIONARY.map((d) => d.word[0]));
    for (const item of [...READINGS, ...LISTENING]) for (const w of item.words) expect(known.has(w), `${item.slug}: ${w}`).toBe(true);
  });

  it("ships a recording for every clip", () => {
    const index = JSON.parse(readFileSync("storage/audio/seed/index.json", "utf8")) as Record<string, { bytes: number; ms: number }>;
    for (const c of allClips()) {
      expect(existsSync(`storage/audio/${c.key}`), c.lines[0]!.text).toBe(true);
      expect(index[c.key]!.ms, c.lines[0]!.text).toBeGreaterThan(300);
    }
  });
});

describe("learning goals", () => {
  it("point only at vocabulary topics that exist", () => {
    const known = CATEGORIES.map(([slug]) => slug);
    for (const { topics } of Object.values(GOALS)) for (const slug of topics) expect(known).toContain(slug);
  });
});
