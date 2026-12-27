import "server-only";
import { addDays, localDay } from "@/lib/dates";
import { db } from "../../db";

const TIMEZONE = "Asia/Tbilisi";

export async function getStats() {
  const today = localDay(TIMEZONE);
  const weekAgo = addDays(today, -6);
  const from = addDays(today, -27);
  const [users, newUsers, premium, activeToday, activeWeek, lessonsDone, tests, speaking, writing, perDay, hard, levels, log, reports] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { createdAt: { gte: weekAgo } } }),
    db.subscription.count({ where: { tier: "PREMIUM", status: { not: "EXPIRED" }, OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }] } }),
    db.dailyGoal.count({ where: { day: today, xp: { gt: 0 } } }),
    db.dailyGoal.findMany({ where: { day: { gte: weekAgo }, xp: { gt: 0 } }, distinct: ["userId"], select: { userId: true } }),
    db.userProgress.count({ where: { status: "COMPLETED" } }),
    db.testResult.aggregate({ _count: true, _avg: { score: true } }),
    db.speakingSession.count(),
    db.writingSubmission.count(),
    db.dailyGoal.groupBy({ by: ["day"], where: { day: { gte: from }, xp: { gt: 0 } }, _count: true }),
    db.$queryRaw<{ id: string; prompt: string; answer: string | null; attempts: number; wrong: number }[]>`
      SELECT q."id", q."prompt", (SELECT a."text" FROM "Answer" a WHERE a."questionId" = q."id" AND a."isCorrect" ORDER BY a."order" LIMIT 1) AS "answer",
             COUNT(*)::int AS "attempts", ROUND(100.0 * COUNT(*) FILTER (WHERE NOT t."isCorrect") / COUNT(*))::int AS "wrong"
      FROM "ExerciseAttempt" t JOIN "Question" q ON q."id" = t."questionId"
      WHERE NOT t."skipped" GROUP BY q."id" HAVING COUNT(*) >= 3 AND COUNT(*) FILTER (WHERE NOT t."isCorrect") > 0
      ORDER BY "wrong" DESC, "attempts" DESC LIMIT 8`,
    db.userProfile.groupBy({ by: ["currentLevel"], _count: true, orderBy: { currentLevel: "asc" } }),
    db.auditLog.findMany({ where: { action: { not: "report" } }, orderBy: { createdAt: "desc" }, take: 12, include: { actor: { select: { profile: { select: { displayName: true } } } } } }),
    db.auditLog.findMany({ where: { action: "report" }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const active = new Map(perDay.map((d) => [d.day.getTime(), d._count]));
  return {
    users, newUsers, premium, activeToday, activeWeek: activeWeek.length, lessonsDone, speaking, writing, hard,
    tests: tests._count, averageScore: tests._avg.score === null ? null : Math.round(tests._avg.score),
    levels: levels.map((l) => ({ cefr: l.currentLevel, users: l._count })),
    days: Array.from({ length: 28 }, (_, i) => addDays(from, i)).map((day) => ({ day: day.toISOString().slice(0, 10), users: active.get(day.getTime()) ?? 0 })),
    log: log.map((l) => ({ id: l.id, who: l.actor?.profile?.displayName ?? "წაშლილი ანგარიში", action: l.action, entity: l.entity, title: (l.detail as { title?: string } | null)?.title ?? null, at: l.createdAt })),
    reports: reports.map((r) => ({ id: r.id, text: (r.detail as { title?: string } | null)?.title ?? "", at: r.createdAt })),
  };
}
