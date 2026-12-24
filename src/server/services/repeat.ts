import "server-only";
import { CEFR_ORDER } from "@/lib/labels";
import { PLANS } from "@/lib/plans";
import { shuffle } from "@/lib/shuffle";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { audioUrl } from "./audio-url";

const SET_SIZE = 8;

/** A fresh handful of recorded sentences from the learner's level, or the highest one the plan opens. */
export async function sentencesToRepeat(user: CurrentUser) {
  const reached = CEFR_ORDER.slice(0, CEFR_ORDER.indexOf(user.profile.currentLevel) + 1);
  const cefr = reached.findLast((level) => PLANS[user.tier].levels.includes(level)) ?? "A1";
  const exercises = await db.exercise.findMany({
    where: { type: "PRONUNCIATION", audioId: { not: null }, lesson: { isPublished: true, unit: { level: { cefr } } } },
    select: { audioId: true, questions: { select: { id: true, prompt: true, promptKa: true } } },
  });
  // The same sentence can appear in more than one lesson.
  const byText = new Map(exercises.flatMap((e) => e.questions.map((q) => [q.prompt, { id: q.id, text: q.prompt, ka: q.promptKa ?? "", audioUrl: audioUrl(e.audioId!) }] as const)));
  return { cefr, sentences: shuffle([...byText.values()]).slice(0, SET_SIZE) };
}
