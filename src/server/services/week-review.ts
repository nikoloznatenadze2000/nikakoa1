import "server-only";
import type { SessionKind, Skill } from "@/generated/prisma/enums";
import { addDays, daysBetween, localDay, weekStart } from "@/lib/dates";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { dailySeries, type DayPoint } from "./progress";

/** Fewer answers than this say nothing about a skill. */
const ENOUGH_ANSWERS = 5;
const WEAK_BELOW = 80;

const totals = (days: DayPoint[]) => ({
  xp: days.reduce((sum, d) => sum + d.xp, 0),
  minutes: days.reduce((sum, d) => sum + d.minutes, 0),
  met: days.filter((d) => d.met).length,
});

function weakestSkill(answers: { skill: Skill; score: number }[]) {
  const bySkill = Map.groupBy(answers, (a) => a.skill);
  return [...bySkill]
    .filter(([, list]) => list.length >= ENOUGH_ANSWERS)
    .map(([skill, list]) => ({ skill, score: Math.round(list.reduce((sum, a) => sum + a.score, 0) / list.length) }))
    .filter((s) => s.score < WEAK_BELOW)
    .sort((a, b) => a.score - b.score)[0] ?? null;
}

/** What the learner did in one Monday to Sunday week and what of it needs another look. `back` counts weeks before this one. */
export async function weekReview(user: CurrentUser, back = 0) {
  const userId = user.id;
  const { timezone } = user.profile;
  const thisWeek = weekStart(localDay(timezone));
  const first = await db.dailyGoal.aggregate({ where: { userId }, _min: { day: true } });
  const oldest = first._min.day ? Math.max(0, daysBetween(weekStart(first._min.day), thisWeek) / 7) : 0;
  const weeksBack = Math.min(Math.max(0, back), oldest);
  const from = addDays(thisWeek, -7 * weeksBack);
  const until = addDays(from, 7);

  // The learner's week starts and ends before or after midnight UTC, so a day more is read on both sides.
  const near = { gte: addDays(from, -1), lt: addDays(until, 1) };
  const inWeek = (at: Date | null) => at !== null && localDay(timezone, at) >= from && localDay(timezone, at) < until;

  const [days, before, lessons, sessions, exam, words, answers, mistakes, due, hardWords] = await Promise.all([
    dailySeries(userId, from, 7),
    dailySeries(userId, addDays(from, -7), 7),
    db.userProgress.findMany({ where: { userId, completedAt: near }, orderBy: { completedAt: "asc" }, select: { completedAt: true, lesson: { select: { id: true, titleKa: true } } } }),
    db.learningSession.findMany({ where: { userId, completedAt: near, kind: { not: "LESSON" } }, select: { kind: true, score: true, completedAt: true } }),
    db.examResult.findMany({ where: { userId, createdAt: near }, select: { paper: true, task: true, createdAt: true } }),
    db.userVocabulary.findMany({ where: { userId, createdAt: near }, orderBy: { createdAt: "asc" }, select: { createdAt: true, vocabulary: { select: { id: true, word: true, translationKa: true } } } }),
    db.exerciseAttempt.findMany({ where: { userId, createdAt: near, skipped: false }, select: { skill: true, score: true, createdAt: true } }),
    // The same questions that "repeat your mistakes" can ask again.
    db.userMistake.findMany({
      where: { userId, resolvedAt: null, lastWrongAt: near, question: { exercise: { type: { notIn: ["WRITE_PARAGRAPH", "SPEAKING_QUESTION"] } } } },
      orderBy: [{ count: "desc" }, { lastWrongAt: "desc" }],
      select: { lastWrongAt: true, question: { select: { id: true, prompt: true, emoji: true, answers: { where: { isCorrect: true }, take: 1, select: { text: true } } } } },
    }),
    db.userVocabulary.count({ where: { userId, dueAt: { lte: new Date() } } }),
    db.userVocabulary.findMany({ where: { userId, lapses: { gt: 0 }, status: { not: "LEARNED" } }, orderBy: [{ lapses: "desc" }, { dueAt: "asc" }], take: 6, select: { vocabulary: { select: { id: true, word: true, translationKa: true } } } }),
  ]);

  const practice = [...Map.groupBy(sessions.filter((s) => inWeek(s.completedAt)), (s) => s.kind)].map(([kind, list]): { kind: SessionKind; count: number; score: number } => ({
    kind,
    count: list.length,
    score: Math.round(list.reduce((sum, s) => sum + (s.score ?? 0), 0) / list.length),
  }));

  return {
    from,
    to: addDays(until, -1),
    weeksBack,
    hasOlder: weeksBack < oldest,
    days,
    ...totals(days),
    before: totals(before),
    lessons: lessons.filter((l) => inWeek(l.completedAt)).map((l) => l.lesson),
    practice: practice.sort((a, b) => b.count - a.count),
    examTasks: new Set(exam.filter((r) => inWeek(r.createdAt)).map((r) => `${r.paper}/${r.task}`)).size,
    words: words.filter((w) => inWeek(w.createdAt)).map((w) => w.vocabulary),
    weakest: weakestSkill(answers.filter((a) => inWeek(a.createdAt))),
    mistakes: mistakes.filter((m) => inWeek(m.lastWrongAt)).map(({ question: q }) => ({ id: q.id, prompt: q.prompt || q.emoji || "", answer: q.answers[0]?.text ?? "" })),
    due,
    hardWords: hardWords.map((w) => w.vocabulary),
  };
}
