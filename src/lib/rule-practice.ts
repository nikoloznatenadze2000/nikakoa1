import type { RuleSound, RuleTopic } from "../../content/reading-rules";
import { shuffle } from "./shuffle";

export type RuleQuestion =
  /** A word was played: which of the two was it? */
  | { kind: "hear"; options: string[]; answer: string }
  /** How are the marked letters read? */
  | { kind: "read"; marked: string; ka: string; options: string[]; answer: string };

export const soundLabel = (s: Pick<RuleSound, "ipa" | "ka">) => (s.ipa ? `${s.ka} [${s.ipa}]` : s.ka);

/** Up to four words to read and four to recognise by ear, in random order. */
export function ruleQuestions(topic: Pick<RuleTopic, "sounds" | "pairs">, random: () => number = Math.random): RuleQuestion[] {
  // Two spellings of one sound count as one option.
  const sounds = topic.sounds.filter((s) => s.ipa);
  const labels = [...new Map(sounds.map((s) => [s.ipa, soundLabel(s)])).values()];
  const words = sounds.flatMap((s) => s.words.filter(([w]) => w.includes("[")).map(([marked, ka]) => ({ marked, ka, answer: labels.find((l) => l.endsWith(`[${s.ipa}]`))! })));
  const read: RuleQuestion[] = labels.length < 2 ? [] : shuffle(words, random).slice(0, 4).map((w) => ({
    kind: "read", ...w, options: shuffle([w.answer, ...shuffle(labels.filter((l) => l !== w.answer), random).slice(0, 2)], random),
  }));
  const hear: RuleQuestion[] = shuffle(topic.pairs, random).slice(0, 8 - read.length).map((pair) => ({
    kind: "hear", options: [...pair], answer: pair[random() < 0.5 ? 0 : 1],
  }));
  return shuffle([...read, ...hear], random);
}
