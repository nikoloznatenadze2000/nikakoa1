import "server-only";
import type { LearningGoal } from "@/generated/prisma/enums";
import { GOALS } from "@/lib/goals";
import { CEFR_ORDER, READING_KIND_KA } from "@/lib/labels";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { bestScores } from "./scores";
import { listTopics } from "./vocabulary";

export interface Suggestion {
  href: string;
  emoji: string;
  titleKa: string;
  note: string;
}

/** Two word topics and two texts that serve the learner's goal and are not finished yet. */
export async function suggestFor(user: CurrentUser, goal: LearningGoal): Promise<Suggestion[]> {
  const { topics: slugs, reading } = GOALS[goal];
  const reached = CEFR_ORDER.slice(0, CEFR_ORDER.indexOf(user.profile.currentLevel) + 1);
  const [topics, texts, scores] = await Promise.all([
    listTopics(user.id),
    db.readingText.findMany({ where: { isPublished: true, kind: { in: reading }, cefr: { in: reached } }, orderBy: [{ cefr: "desc" }, { order: "asc" }], select: { id: true, titleKa: true, cefr: true, kind: true } }),
    bestScores(user.id, "READING"),
  ]);
  const words = slugs.flatMap((slug) => topics.find((t) => t.slug === slug && t.met < t.total) ?? []).slice(0, 2);
  return [
    ...(goal === "EXAM" ? [{ href: "/exam", emoji: "🎓", titleKa: "ეროვნული გამოცდა", note: "შვიდივე დავალება, 70 ქულა" }] : []),
    ...words.map((t) => ({ href: `/vocabulary?category=${t.slug}`, emoji: t.emoji, titleKa: t.titleKa, note: `ლექსიკა, ${t.met} / ${t.total} სიტყვა` })),
    ...texts.filter((t) => !scores.has(t.id)).slice(0, 2).map((t) => ({ href: `/reading/${t.id}`, emoji: "📖", titleKa: t.titleKa, note: `${READING_KIND_KA[t.kind]}, ${t.cefr}` })),
  ];
}
