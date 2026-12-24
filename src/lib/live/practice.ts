import { normalizeAnswer, PRONUNCIATION_PASS } from "@/lib/grading";
import type { Heard, HeardWord } from "@/lib/speaking";

/** Sound scores decide when there are any; otherwise the word just has to be recognised. */
export function saidRight(word: string, heard: Heard): boolean {
  if (heard.words) return heard.words.length > 0 && heard.words.every((w) => w.score >= PRONUNCIATION_PASS);
  return ` ${normalizeAnswer(heard.text)} `.includes(` ${normalizeAnswer(word)} `);
}

/** The words worth telling the tutor about, worst first. */
export const weakWords = (heard: Heard): HeardWord[] =>
  (heard.words ?? []).filter((w) => w.score < PRONUNCIATION_PASS).sort((a, b) => a.score - b.score).slice(0, 5);
