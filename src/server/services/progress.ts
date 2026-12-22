import "server-only";
import type { Skill } from "@/generated/prisma/enums";
import { addDays, localDay, visibleStreak, weekStart } from "@/lib/dates";
import { SKILLS } from "@/lib/labels";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";

export interface DayPoint {
  day: string;
  xp: number;
  minutes: number;
  met: boolean;
}

export async function dailySeries(userId: string, from: Date, days: number): Promise<DayPoint[]> {
  const rows = await db.dailyGoal.findMany({ where: { userId, day: { gte: from, lt: addDays(from, days) } } });
  const byDay = new Map(rows.map((r) => [r.day.getTime(), r]));
  return Array.from({ length: days }, (_, i) => {
    const day = addDays(from, i);
    const row = byDay.get(day.getTime());
    return { day: day.toISOString().slice(0, 10), xp: row?.xp ?? 0, minutes: Math.round((row?.seconds ?? 0) / 60), met: Boolean(row?.metAt) };
  });
}

/** Average score per skill over the latest answers. Null means there is no data yet, which is not the same as zero. */
export async function skillPerformance(userId: string): Promise<Record<Skill, number | null>> {
  const rows = await db.$queryRaw<{ skill: Skill; score: number }[]>`
    SELECT "skill"::text AS "skill", ROUND(AVG("score"))::int AS "score" FROM (
      SELECT "skill", "score", ROW_NUMBER() OVER (PARTITION BY "skill" ORDER BY "createdAt" DESC) AS n
      FROM "ExerciseAttempt" WHERE "userId" = ${userId} AND NOT "skipped"
    ) recent WHERE n <= 100 GROUP BY "skill"`;
  const [writing, speaking] = await Promise.all([
    db.writingSubmission.aggregate({ where: { userId, score: { not: null } }, _avg: { score: true } }),
    db.speakingSession.aggregate({ where: { userId, overall: { not: null } }, _avg: { overall: true } }),
  ]);
  const scores = Object.fromEntries(SKILLS.map((s) => [s, rows.find((r) => r.skill === s)?.score ?? null])) as Record<Skill, number | null>;
  // Full essays and AI conversations say more than single exercises, so they win when present.
  if (writing._avg.score !== null) scores.WRITING = Math.round(writing._avg.score);
  if (speaking._avg.overall !== null) scores.SPEAKING = Math.round(speaking._avg.overall);
  return scores;
}

export const weakSkills = (scores: Record<Skill, number | null>) =>
  SKILLS.filter((s) => scores[s] !== null && scores[s]! < 80).sort((a, b) => scores[a]! - scores[b]!);

export async function getOverview(user: CurrentUser) {
  const today = localDay(user.profile.timezone);
  const [week, goal, lessonsDone, wordsLearned, totals, skills] = await Promise.all([
    dailySeries(user.id, weekStart(today), 7),
    db.dailyGoal.findUnique({ where: { userId_day: { userId: user.id, day: today } } }),
    db.userProgress.count({ where: { userId: user.id, status: "COMPLETED" } }),
    db.userVocabulary.count({ where: { userId: user.id, repetitions: { gte: 2 } } }),
    db.dailyGoal.aggregate({ where: { userId: user.id }, _sum: { seconds: true } }),
    skillPerformance(user.id),
  ]);
  return {
    todayKey: today.toISOString().slice(0, 10),
    week,
    todayXp: goal?.xp ?? 0,
    goalXp: user.profile.dailyGoalXp,
    streak: visibleStreak(user.profile.streak, user.profile.lastActiveDay, today),
    lessonsDone,
    wordsLearned,
    totalSeconds: totals._sum.seconds ?? 0,
    skills,
  };
}

export async function getHistory(userId: string) {
  const [tests, sessions, speaking, writing] = await Promise.all([
    db.testResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10, include: { session: { select: { titleKa: true } } } }),
    db.learningSession.findMany({ where: { userId, completedAt: { not: null } }, orderBy: { completedAt: "desc" }, take: 10 }),
    db.speakingSession.findMany({ where: { userId, endedAt: { not: null } }, orderBy: { endedAt: "desc" }, take: 5 }),
    db.writingSubmission.findMany({ where: { userId, score: { not: null } }, orderBy: { createdAt: "desc" }, take: 5, include: { prompt: { select: { titleKa: true } } } }),
  ]);
  return { tests, sessions, speaking, writing };
}
