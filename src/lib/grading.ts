import type { ExerciseType } from "@/generated/prisma/enums";

export interface GradableQuestion {
  prompt: string;
  explanationKa: string;
  minWords: number | null;
  answers: { id: string; text: string; isCorrect: boolean }[];
}

export interface Grade {
  isCorrect: boolean;
  /** 0-100 */
  score: number;
  correctAnswer: string;
  feedbackKa: string;
}

/** Spoken answers at or above this share of matched words count as correct. */
export const PRONUNCIATION_PASS = 70;

const ALWAYS_CHOICE: ReadonlySet<ExerciseType> = new Set(["MULTIPLE_CHOICE", "LISTEN_SELECT", "READ_ANSWER"]);
const MATCHING: ReadonlySet<ExerciseType> = new Set(["MATCH_DEFINITION", "MATCH_PICTURE"]);
const OPEN_ENDED: ReadonlySet<ExerciseType> = new Set(["WRITE_PARAGRAPH", "SPEAKING_QUESTION"]);
const MAY_BE_CHOICE: ReadonlySet<ExerciseType> = new Set(["FILL_BLANK", "COMPLETE_CONVERSATION"]);

export const isMatching = (type: ExerciseType) => MATCHING.has(type);
export const isOpenEnded = (type: ExerciseType) => OPEN_ENDED.has(type);
export const isSpoken = (type: ExerciseType) => type === "PRONUNCIATION" || type === "SPEAKING_QUESTION";

/** Fill-in and conversation questions become multiple choice once a wrong option is supplied. */
export function isChoice(type: ExerciseType, answers: { isCorrect: boolean }[]): boolean {
  return ALWAYS_CHOICE.has(type) || (MAY_BE_CHOICE.has(type) && answers.some((a) => !a.isCorrect));
}

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b/g, "cannot"],
  [/\bcan not\b/g, "cannot"],
  [/\bwon't\b/g, "will not"],
  [/\bshan't\b/g, "shall not"],
  [/n't\b/g, " not"],
  [/\bi'm\b/g, "i am"],
  [/\blet's\b/g, "let us"],
  [/'re\b/g, " are"],
  [/'ve\b/g, " have"],
  [/'ll\b/g, " will"],
  // 'd is also "had", so only before words that follow "would".
  [/'d (?=(like|love|prefer|rather|be|help|go)\b)/g, " would "],
  [/\b(he|she|it|that|what|where|who|how|there|here)'s\b/g, "$1 is"],
];

/** Reduces an answer to what matters: case, accents (café), punctuation and contractions are ignored. */
export function normalizeAnswer(text: string): string {
  let out = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[‘’`´]/g, "'");
  for (const [pattern, replacement] of CONTRACTIONS) out = out.replace(pattern, replacement);
  return out
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .replace(/(^|\s)'+|'+(\s|$)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Share of target words that were said, in order (longest common subsequence). */
export function speechSimilarity(target: string, heard: string): number {
  const a = normalizeAnswer(target).split(" ").filter(Boolean);
  const b = normalizeAnswer(heard).split(" ").filter(Boolean);
  if (a.length === 0 || b.length === 0) return 0;
  let previous = new Array<number>(b.length + 1).fill(0);
  for (const word of a) {
    const row = [0];
    for (let j = 1; j <= b.length; j++) {
      row[j] = word === b[j - 1] ? previous[j - 1]! + 1 : Math.max(previous[j]!, row[j - 1]!);
    }
    previous = row;
  }
  // Dividing by the longer side stops a stream of extra words from scoring 100.
  return Math.round((previous[b.length]! / Math.max(a.length, b.length)) * 100);
}

function gradeOpenEnded(question: GradableQuestion, response: string): Grade {
  const words = countWords(response);
  const target = question.minWords ?? 5;
  const unique = new Set(normalizeAnswer(response).split(" ")).size;
  const enough = words >= target && unique >= Math.min(target, words) * 0.5;
  const score = enough ? 80 : Math.min(60, Math.round((words / target) * 60));
  return {
    isCorrect: enough,
    score,
    correctAnswer: question.answers.find((a) => a.isCorrect)?.text ?? "",
    feedbackKa: enough
      ? "პასუხის მოცულობა საკმარისია. გრამატიკა და ლექსიკა ამ შეფასებაში არ შემოწმებულა; შეადარე შენი პასუხი ნიმუშს."
      : `პასუხი ძალიან მოკლეა: ${words} სიტყვა, საჭიროა მინიმუმ ${target}.`,
  };
}

/** Grades everything that has a fixed answer. Open-ended types fall back to a length check. */
export function gradeAnswer(type: ExerciseType, question: GradableQuestion, response: string): Grade {
  const accepted = question.answers.filter((a) => a.isCorrect);
  const correctAnswer = accepted[0]?.text ?? question.prompt;

  if (isOpenEnded(type)) return gradeOpenEnded(question, response);

  if (type === "PRONUNCIATION") {
    const score = speechSimilarity(question.prompt, response);
    const isCorrect = score >= PRONUNCIATION_PASS;
    return {
      isCorrect,
      score,
      correctAnswer: question.prompt,
      feedbackKa: isCorrect
        ? question.explanationKa
        : `სისტემამ გაიგო: „${response || "…"}“. მოუსმინე ნიმუშს და სცადე უფრო ნელა. ${question.explanationKa}`.trim(),
    };
  }

  const isCorrect =
    isChoice(type, question.answers) || isMatching(type)
      ? accepted.some((a) => a.id === response || a.text === response)
      : accepted.some((a) => normalizeAnswer(a.text) === normalizeAnswer(response));

  return { isCorrect, score: isCorrect ? 100 : 0, correctAnswer, feedbackKa: question.explanationKa };
}
