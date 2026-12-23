import type { FilmContent } from "./films";
import type { Accent, AssessmentKind, Cefr, ExercisePurpose, ExerciseType, Skill } from "../src/generated/prisma/enums";
import { shuffle } from "../src/lib/shuffle";
import { clip, type Clip } from "./audio";
import type { Choice, Fill, Fix, GrammarContent, ListeningContent, Pair, ReadingContent, UnitContent, Word } from "./types";

export interface QuestionSeed {
  prompt: string;
  promptKa?: string;
  emoji?: string;
  why?: string;
  minWords?: number;
  right: string[];
  wrong?: string[];
}

export interface ExerciseSeed {
  type: ExerciseType;
  skill: Skill;
  instructionKa: string;
  purpose?: ExercisePurpose;
  passage?: string;
  audio?: Clip;
  points?: number;
  questions: QuestionSeed[];
}

export interface AssessmentSeed {
  kind: AssessmentKind;
  titleKa: string;
  descriptionKa: string;
  minutes: number;
  exercises: ExerciseSeed[];
}

const SAY: Record<ExerciseType, string> = {
  MULTIPLE_CHOICE: "აირჩიე სწორი პასუხი",
  FILL_BLANK: "შეავსე გამოტოვებული ადგილი",
  TRANSLATE_TO_TARGET: "თარგმნე ინგლისურად",
  TRANSLATE_TO_NATIVE: "ააწყვე ქართული თარგმანი",
  MATCH_DEFINITION: "დააკავშირე სიტყვა და განმარტება",
  MATCH_PICTURE: "დააკავშირე სურათი და სიტყვა",
  ORDER_WORDS: "დაალაგე სიტყვები სწორი რიგით",
  CORRECT_MISTAKE: "იპოვე შეცდომა და დაწერე წინადადება სწორად",
  LISTEN_SELECT: "მოუსმინე და აირჩიე სწორი პასუხი",
  LISTEN_TYPE: "მოუსმინე და დაწერე, რაც გაიგონე",
  READ_ANSWER: "წაიკითხე ტექსტი და უპასუხე",
  COMPLETE_CONVERSATION: "მოუსმინე დიალოგს და შეავსე",
  WRITE_PARAGRAPH: "დაწერე მოკლე ტექსტი ინგლისურად",
  PRONUNCIATION: "მოუსმინე და გაიმეორე ხმამაღლა",
  SPEAKING_QUESTION: "უპასუხე კითხვას ზეპირად",
};

const exercise = (type: ExerciseType, skill: Skill, questions: QuestionSeed[], extra: Partial<ExerciseSeed> = {}): ExerciseSeed => ({
  type, skill, instructionKa: SAY[type], questions, ...extra,
});

const fromChoice = ([prompt, right, wrong1, wrong2, why]: Choice): QuestionSeed => ({ prompt, right: [right], wrong: [wrong1, wrong2], why });
const fromFill = ([prompt, right, promptKa, why]: Fill): QuestionSeed => ({ prompt, promptKa, right, why });
const fromFix = ([prompt, right, why, also = []]: Fix): QuestionSeed => ({ prompt, right: [right, ...also], why });

/** Always the same pick for the same seed, so re-running the build changes nothing. */
export function pick<T>(items: readonly T[], count: number, seed: number): T[] {
  let state = seed * 2654435761 + 1;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  return shuffle(items, random).slice(0, count);
}

const others = (words: Word[], word: Word) => words.filter((w) => w[0] !== word[0]);
const meaningNote = (w: Word) => `${w[0]} ნიშნავს: ${w[1]}. მაგალითი: ${w[6]}`;

const askMeaning = (words: Word[], word: Word, seed: number): QuestionSeed => ({
  prompt: word[0], right: [word[1]], wrong: pick(others(words, word), 3, seed).map((w) => w[1]), why: meaningNote(word),
});

const askWord = (words: Word[], word: Word, seed: number): QuestionSeed => ({
  prompt: `როგორ არის ინგლისურად „${word[1]}“?`, right: [word[0]], wrong: pick(others(words, word), 3, seed).map((w) => w[0]), why: meaningNote(word),
});

/** The dictionary example with the word cut out; undefined when the word appears in another form. */
function gapFromExample(words: Word[], word: Word, seed: number): QuestionSeed | undefined {
  const pattern = new RegExp(`\\b${word[0]}\\b`, "i");
  if (!pattern.test(word[6])) return undefined;
  const samePart = others(words, word).filter((w) => w[2] === word[2]);
  const pool = samePart.length >= 2 ? samePart : others(words, word);
  return { prompt: word[6].replace(pattern, "___"), promptKa: word[7], right: [word[0]], wrong: pick(pool, 2, seed).map((w) => w[0]), why: meaningNote(word) };
}

const toEnglish = ([en, ka, also = []]: Pair, guided: boolean): QuestionSeed => ({
  prompt: ka, right: [en, ...also],
  ...(guided && { promptKa: `დაიწყე ასე: ${en.split(" ").slice(0, 2).join(" ")} …` }),
});

function toGeorgian([en, ka]: Pair, decoy: Pair): QuestionSeed {
  const used = new Set(ka.replace(/[.,!?]/g, "").split(/\s+/));
  const extra = decoy[1].replace(/[.,!?]/g, "").split(/\s+/).filter((w) => !used.has(w)).slice(0, 2);
  return { prompt: en, right: [ka], wrong: extra };
}

const order = ([en, ka]: Pair): QuestionSeed => ({ prompt: "", promptKa: ka, right: [en] });

const hear = (pairs: Pair[], pair: Pair, seed: number, accent: Accent): ExerciseSeed =>
  exercise("LISTEN_SELECT", "LISTENING", [{ prompt: "რას ნიშნავს ეს წინადადება?", right: [pair[1]], wrong: pick(pairs.filter((p) => p !== pair), 2, seed).map((p) => p[1]), why: `ჩანაწერში ითქვა: ${pair[0]}` }], { audio: clip(pair[0], accent) });

const dictate = ([en, ka, also = []]: Pair, accent: Accent): ExerciseSeed =>
  exercise("LISTEN_TYPE", "LISTENING", [{ prompt: "", promptKa: ka, right: [en, ...also.filter((a) => a.replace(/\W/g, "") === en.replace(/\W/g, ""))], why: `ჩანაწერში ითქვა: ${en}` }], { audio: clip(en, accent) });

const repeat = ([en, ka]: Pair, accent: Accent): ExerciseSeed =>
  exercise("PRONUNCIATION", "SPEAKING", [{ prompt: en, promptKa: ka, right: [en] }], { audio: clip(en, accent) });

const matchPictures = (words: Word[]) => exercise("MATCH_PICTURE", "VOCABULARY", words.map((w) => ({ prompt: "", emoji: w[4], right: [w[0]], why: meaningNote(w) })), { points: 5 });
const matchDefinitions = (words: Word[]) => exercise("MATCH_DEFINITION", "VOCABULARY", words.map((w) => ({ prompt: w[0], right: [w[5]], why: meaningNote(w) })), { points: 5 });

export const LESSON_FOCUS: Skill[] = ["VOCABULARY", "GRAMMAR", "LISTENING", "READING", "SPEAKING"];

/** The five lessons of a unit. Between them they use all fifteen exercise types. */
export function buildLessons(unit: UnitContent, seed: number, accent: Accent, guided = false): ExerciseSeed[][] {
  const { words, pairs } = unit;
  const pictured = words.filter((w) => w[4]).slice(0, 4);
  const rest = words.filter((w) => !pictured.includes(w)).slice(0, 4);
  const gaps = words.flatMap((w, i) => gapFromExample(words, w, seed * 31 + i) ?? []);
  const pair = (i: number) => pairs[i]!;

  return [
    [
      ...(pictured.length >= 3 ? [matchPictures(pictured)] : []),
      exercise("MULTIPLE_CHOICE", "VOCABULARY", rest.slice(0, 3).map((w, i) => askMeaning(words, w, seed * 7 + i))),
      dictate([words[0]![0], words[0]![1]], accent),
      exercise("FILL_BLANK", "VOCABULARY", gaps.slice(0, 3)),
      matchDefinitions([...rest, ...pictured].slice(0, 4)),
      dictate([words[4]![0], words[4]![1]], accent),
      repeat([words[1]![6], words[1]![7]], accent),
    ],
    [
      exercise("MULTIPLE_CHOICE", "GRAMMAR", unit.choose.map(fromChoice)),
      exercise("FILL_BLANK", "GRAMMAR", unit.fill.map(fromFill)),
      exercise("ORDER_WORDS", "GRAMMAR", [order(pair(0)), order(pair(1))]),
      exercise("CORRECT_MISTAKE", "GRAMMAR", unit.fix.map(fromFix)),
      exercise("TRANSLATE_TO_TARGET", "GRAMMAR", [toEnglish(pair(2), guided)]),
    ],
    [
      hear(pairs, pair(3), seed, accent),
      hear(pairs, pair(1), seed + 1, accent),
      exercise("COMPLETE_CONVERSATION", "LISTENING", unit.dialogue.gaps.map(fromChoice), { audio: clip(unit.dialogue.lines, accent) }),
      dictate(pair(4), accent),
      exercise("TRANSLATE_TO_NATIVE", "LISTENING", [toGeorgian(pair(5), pair(0))]),
      repeat(pair(3), accent),
    ],
    [
      exercise("READ_ANSWER", "READING", unit.reading.questions.map(fromChoice), { passage: unit.reading.text }),
      exercise("TRANSLATE_TO_NATIVE", "READING", [toGeorgian(pair(0), pair(2)), toGeorgian(pair(4), pair(3))]),
      exercise("FILL_BLANK", "VOCABULARY", gaps.slice(3, 6)),
      exercise("TRANSLATE_TO_TARGET", "WRITING", [toEnglish(pair(3), guided)]),
    ],
    [
      repeat(pair(4), accent),
      repeat(pair(0), accent),
      exercise("SPEAKING_QUESTION", "SPEAKING", [{ prompt: unit.speak.question, promptKa: unit.speak.ka, right: [unit.speak.sample], minWords: 5 }], { points: 20 }),
      exercise("TRANSLATE_TO_TARGET", "WRITING", [toEnglish(pair(5), guided)]),
      exercise("WRITE_PARAGRAPH", "WRITING", [{ prompt: unit.write.prompt, promptKa: unit.write.ka, right: [unit.write.sample], minWords: unit.write.min }], { points: 30 }),
    ],
  ];
}

export function buildUnitExam(unit: UnitContent, seed: number, accent: Accent, guided = false): AssessmentSeed {
  const { words, pairs } = unit;
  const gaps = words.flatMap((w, i) => gapFromExample(words, w, seed * 13 + i) ?? []);
  return {
    kind: "UNIT_EXAM",
    titleKa: `თავის გამოცდა: ${unit.ka}`,
    descriptionKa: "ამოწმებს თავის ლექსიკას, გრამატიკასა და მოსმენას. ჩასაბარებლად საჭიროა 70%.",
    minutes: 12,
    exercises: [
      exercise("MULTIPLE_CHOICE", "VOCABULARY", pick(words, 3, seed).map((w, i) => askWord(words, w, seed + i))),
      hear(pairs, pairs[0]!, seed + 5, accent),
      exercise("FILL_BLANK", "GRAMMAR", unit.fill.map(fromFill)),
      exercise("ORDER_WORDS", "GRAMMAR", [order(pairs[2]!), order(pairs[3]!)]),
      dictate(pairs[2]!, accent),
      exercise("FILL_BLANK", "VOCABULARY", gaps.slice(-2)),
      exercise("CORRECT_MISTAKE", "GRAMMAR", [fromFix(unit.fix[1]!)]),
      exercise("TRANSLATE_TO_TARGET", "WRITING", [toEnglish(pairs[1]!, guided)]),
    ],
  };
}

export function buildLevelExam(cefr: Cefr, units: UnitContent[], guided = false): AssessmentSeed {
  const accents: Accent[] = ["US", "GB"];
  const at = (i: number) => units[i % units.length]!;
  return {
    kind: "LEVEL_EXAM",
    titleKa: `${cefr} დონის საბოლოო გამოცდა`,
    descriptionKa: "მოიცავს დონის ათივე თავს და ხსნის შემდეგ დონეს. ჩასაბარებლად საჭიროა 70%.",
    minutes: 30,
    exercises: [
      exercise("MULTIPLE_CHOICE", "VOCABULARY", units.map((u, i) => askWord(u.words, u.words[(i * 3) % u.words.length]!, 900 + i))),
      exercise("MULTIPLE_CHOICE", "GRAMMAR", units.map((u, i) => fromChoice(u.choose[i % 3]!))),
      ...[1, 4, 7].map((i) => hear(at(i).pairs, at(i).pairs[5]!, 950 + i, accents[i % 2]!)),
      exercise("READ_ANSWER", "READING", at(8).reading.questions.map(fromChoice), { passage: at(8).reading.text }),
      ...[2, 5].map((i) => dictate(at(i).pairs[1]!, accents[i % 2]!)),
      exercise("CORRECT_MISTAKE", "GRAMMAR", [0, 3, 6, 9].map((i) => fromFix(at(i).fix[0]!))),
      exercise("TRANSLATE_TO_TARGET", "WRITING", [1, 5, 9].map((i) => toEnglish(at(i).pairs[4]!, guided))),
    ],
  };
}

export function buildGrammar(topic: GrammarContent): ExerciseSeed[] {
  const practice = topic.practice.map((item) => {
    if (item[0] === "choose") return exercise("MULTIPLE_CHOICE", "GRAMMAR", [fromChoice(item.slice(1) as unknown as Choice)]);
    if (item[0] === "fill") return exercise("FILL_BLANK", "GRAMMAR", [fromFill(item.slice(1) as unknown as Fill)]);
    return exercise("CORRECT_MISTAKE", "GRAMMAR", [fromFix(item.slice(1) as unknown as Fix)]);
  });
  const test = topic.test.map((c) => exercise("MULTIPLE_CHOICE", "GRAMMAR", [fromChoice(c)], { purpose: "TEST" }));
  return [...practice, ...test];
}

export const buildListening = (item: ListeningContent): ExerciseSeed => exercise("LISTEN_SELECT", "LISTENING", item.questions.map(fromChoice));
export const buildReading = (item: ReadingContent): ExerciseSeed => exercise("READ_ANSWER", "READING", item.questions.map(fromChoice), { passage: item.body });

export const buildFilm = (item: FilmContent): ExerciseSeed => exercise("MULTIPLE_CHOICE", "LISTENING", item.questions.map(fromChoice));

export function buildVocabularyTest(titleKa: string, words: Word[], seed: number): AssessmentSeed {
  const chosen = pick(words, 15, seed);
  const gaps = chosen.slice(10).flatMap((w, i) => gapFromExample(words, w, seed + 40 + i) ?? []);
  return {
    kind: "VOCABULARY",
    titleKa,
    descriptionKa: "სიტყვების მნიშვნელობა და გამოყენება წინადადებაში.",
    minutes: 10,
    exercises: [
      exercise("MULTIPLE_CHOICE", "VOCABULARY", chosen.slice(0, 5).map((w, i) => askMeaning(words, w, seed + i))),
      exercise("MULTIPLE_CHOICE", "VOCABULARY", chosen.slice(5, 10).map((w, i) => askWord(words, w, seed + 20 + i))),
      exercise("FILL_BLANK", "VOCABULARY", gaps),
    ],
  };
}

export function buildWritingTest(titleKa: string, tasks: { en: string; ka: string; min: number; sample: string }[]): AssessmentSeed {
  return {
    kind: "WRITING",
    titleKa,
    descriptionKa: "ორი წერითი დავალება. AI-ის ჩართვის შემთხვევაში ფასდება გრამატიკაც და ლექსიკაც.",
    minutes: 25,
    exercises: tasks.map((t) => exercise("WRITE_PARAGRAPH", "WRITING", [{ prompt: t.en, promptKa: t.ka, right: [t.sample], minWords: t.min }], { points: 30 })),
  };
}
