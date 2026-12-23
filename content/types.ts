import type { Accent, Cefr, ListeningKind, ReadingKind, WritingKind } from "../src/generated/prisma/enums";

/** [word, Georgian, part of speech, IPA, emoji or "", English definition, example, example in Georgian, synonyms, antonyms] */
export type Word = [string, string, string, string, string, string, string, string, string[]?, string[]?];
/** [prompt with ___ or a question, right answer, wrong, wrong, why (Georgian)] */
export type Choice = [string, string, string, string, string];
/** [prompt with ___, accepted answers, Georgian translation, why (Georgian)] */
export type Fill = [string, string[], string, string];
/** [sentence with a mistake, corrected, why (Georgian), other accepted corrections] */
export type Fix = [wrong: string, right: string, why: string, also?: string[]];
/** [English, Georgian, other accepted English versions] */
export type Pair = [string, string, string[]?];

export interface UnitContent {
  en: string;
  ka: string;
  about: string;
  category: string;
  /** Five lessons in fixed order: words, grammar, listening, reading, speaking and writing. */
  lessons: [en: string, ka: string, objective: string][];
  words: Word[];
  choose: Choice[];
  fill: Fill[];
  fix: Fix[];
  pairs: Pair[];
  dialogue: { lines: string; gaps: Choice[] };
  reading: { text: string; questions: Choice[] };
  speak: { question: string; ka: string; sample: string };
  write: { prompt: string; ka: string; min: number; sample: string };
}

/** Title, summary and lesson objectives of a unit. A level without material yet shows only these. */
export type UnitOutline = Pick<UnitContent, "en" | "ka" | "about" | "lessons">;

/** Everything a unit above A2 adds to its entry in outline.ts. */
export type UnitMaterial = Omit<UnitContent, keyof UnitOutline>;

export interface GrammarContent {
  slug: string;
  en: string;
  ka: string;
  cefr: Cefr;
  premium?: boolean;
  summary: string;
  explanation: string;
  examples: [en: string, ka: string][];
  mistakes: Fix[];
  practice: (["choose", ...Choice] | ["fill", ...Fill] | ["fix", ...Fix])[];
  test: Choice[];
}

export interface ListeningContent {
  slug: string;
  kind: ListeningKind;
  cefr: Cefr;
  accent: Accent;
  premium?: boolean;
  en: string;
  ka: string;
  transcript: string;
  transcriptKa: string;
  questions: Choice[];
  words: string[];
}

export interface ReadingContent {
  slug: string;
  kind: ReadingKind;
  cefr: Cefr;
  en: string;
  ka: string;
  body: string;
  bodyKa: string;
  grammar: string;
  questions: Choice[];
  words: string[];
}

export interface WritingContent {
  slug: string;
  kind: WritingKind;
  cefr: Cefr;
  ka: string;
  prompt: string;
  promptKa: string;
  min: number;
  max: number;
}
