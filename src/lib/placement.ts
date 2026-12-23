import type { Cefr } from "@/generated/prisma/enums";
import { CEFR_ORDER } from "./labels";
import { shuffle } from "./shuffle";

export interface PlacementQuestion {
  /** A sentence with a gap, or a short text and a question about it. */
  prompt: string;
  right: string;
  wrong: [string, string, string];
}

export const STEP_QUESTIONS = 3;
const STEP_PASS = 2;
export const FIRST_LEVEL: Cefr = "A2";

/**
 * Questions about what each level teaches. The answers may reach the browser: the test awards nothing,
 * and a learner can pick any level by hand anyway.
 */
export const PLACEMENT: Record<Cefr, PlacementQuestion[]> = {
  A1: [
    { prompt: "My sister ___ a doctor.", right: "is", wrong: ["are", "am", "be"] },
    { prompt: "I have two ___.", right: "children", wrong: ["child", "childs", "childrens"] },
    { prompt: "He ___ coffee every morning.", right: "drinks", wrong: ["drink", "drinking", "to drink"] },
    { prompt: "___ do you live? In Batumi.", right: "Where", wrong: ["When", "Who", "Why"] },
    { prompt: "We don't go to school ___ Sunday.", right: "on", wrong: ["in", "at", "to"] },
    { prompt: "Today is Monday. Tomorrow is ___.", right: "Tuesday", wrong: ["Thursday", "Sunday", "Friday"] },
  ],
  A2: [
    { prompt: "We ___ to the cinema last night.", right: "went", wrong: ["go", "have gone", "were go"] },
    { prompt: "This hotel is ___ than the other one.", right: "cheaper", wrong: ["cheap", "more cheap", "cheapest"] },
    { prompt: "Look at those black clouds! It ___ rain.", right: "is going to", wrong: ["goes to", "went to", "is going"] },
    { prompt: "There isn't ___ milk in the fridge.", right: "any", wrong: ["some", "many", "a"] },
    { prompt: "You ___ wear a seat belt in a car. It's the law.", right: "must", wrong: ["might", "mustn't", "would"] },
    { prompt: "I was tired, ___ I went to bed early.", right: "so", wrong: ["because", "but", "or"] },
  ],
  B1: [
    { prompt: "I ___ here since 2019.", right: "have worked", wrong: ["work", "am working", "was working"] },
    { prompt: "If it rains tomorrow, we ___ at home.", right: "will stay", wrong: ["stayed", "would stay", "had stayed"] },
    { prompt: "The bridge ___ in 1890.", right: "was built", wrong: ["built", "has built", "is building"] },
    { prompt: "I was cooking dinner when the phone ___.", right: "rang", wrong: ["was ringing", "rings", "has rung"] },
    { prompt: "She's the woman ___ son plays for the national team.", right: "whose", wrong: ["who", "which", "that"] },
    { prompt: "I'm really looking forward to ___ you.", right: "seeing", wrong: ["see", "saw", "have seen"] },
  ],
  B2: [
    { prompt: "If I had known about the traffic, I ___ earlier.", right: "would have left", wrong: ["would leave", "had left", "will have left"] },
    { prompt: "He denied ___ the money.", right: "taking", wrong: ["to take", "take", "that take"] },
    { prompt: "By the end of next year, they ___ the new stadium.", right: "will have finished", wrong: ["finished", "are finishing", "have finished"] },
    { prompt: "The lights are off. They ___ gone out.", right: "must have", wrong: ["must", "should", "can have"] },
    { prompt: "___ the bad weather, the match went ahead.", right: "Despite", wrong: ["Although", "However", "Because of"] },
    { prompt: "The company has decided to ___ the meeting until next week.", right: "put off", wrong: ["put on", "put up with", "put out"] },
  ],
  C1: [
    { prompt: "Not only ___ late, but he also forgot the documents.", right: "did he arrive", wrong: ["he arrived", "he did arrive", "arrived he"] },
    { prompt: "The committee recommended that the proposal ___ rejected.", right: "be", wrong: ["is", "was", "being"] },
    { prompt: "Her explanation was so ___ that nobody could follow it.", right: "convoluted", wrong: ["lucid", "concise", "coherent"] },
    { prompt: "___ in plain language, the report reached a wide audience.", right: "Written", wrong: ["Writing", "Having written", "To write"] },
    { prompt: "The new evidence ___ doubt on the witness's story.", right: "casts", wrong: ["makes", "puts", "gives"] },
    { prompt: "We should get there by six, ___ there are no delays.", right: "provided", wrong: ["unless", "otherwise", "whereas"] },
  ],
  C2: [
    { prompt: "The minister's reply was a masterclass in ___: it was impossible to tell where she stood.", right: "equivocation", wrong: ["candour", "brevity", "contrition"] },
    { prompt: "___ it not been for her quick thinking, the fire would have spread.", right: "Had", wrong: ["If", "Were", "Should"] },
    { prompt: "I wouldn't trust him: he has a habit of being ___ with the truth.", right: "economical", wrong: ["thrifty", "frugal", "financial"] },
    { prompt: "He is ___ to criticism: nothing you say will change his mind.", right: "impervious", wrong: ["susceptible", "conducive", "amenable"] },
    { prompt: "Try as he ___, he could not open the door.", right: "might", wrong: ["did", "would", "should"] },
    { prompt: "The article merely ___ the surface of a very complex problem.", right: "scratches", wrong: ["touches", "rubs", "cuts"] },
  ],
};

/**
 * Starts at A2 and climbs while the learner passes. The first level they fail is the one to study.
 * A learner who fails A2 is asked about A1 to tell the two apart.
 */
export function afterStep(level: Cefr, right: number): { level: Cefr; done: boolean } {
  const passed = right >= STEP_PASS;
  if (level === "A1") return { level: passed ? "A2" : "A1", done: true };
  if (!passed) return level === FIRST_LEVEL ? { level: "A1", done: false } : { level, done: true };
  const next = CEFR_ORDER[CEFR_ORDER.indexOf(level) + 1];
  return next ? { level: next, done: false } : { level, done: true };
}

/** Three questions of a level in random order, so a second try is not the same test. */
export const pickQuestions = (level: Cefr, random?: () => number) =>
  shuffle(PLACEMENT[level], random).slice(0, STEP_QUESTIONS).map((q) => ({ prompt: q.prompt, right: q.right, options: shuffle([q.right, ...q.wrong], random) }));
