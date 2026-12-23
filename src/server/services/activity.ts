import { addDays, localDay, nextStreak, weekStart } from "@/lib/dates";
import type { Metric } from "@/generated/prisma/enums";
import { db, type Tx } from "../db";
import { conflict, notFound } from "../errors";

export interface Activity {
  xp: number;
  reason: string;
  refId?: string;
  seconds?: number;
  lessons?: number;
  wordsReviewed?: number;
}

/** Single entry point for "the learner did something": XP, streak and the daily goal move together. */
export async function recordActivity(tx: Tx, userId: string, activity: Activity) {
  // Lock the profile so two parallel requests cannot both advance the streak.
  await tx.$queryRaw`SELECT 1 FROM "UserProfile" WHERE "userId" = ${userId} FOR UPDATE`;
  const profile = await tx.userProfile.findUniqueOrThrow({ where: { userId } });
  const today = localDay(profile.timezone);
  const { streak, streakSavedDay } = nextStreak(profile, today);

  await tx.userProfile.update({
    where: { userId },
    data: {
      xp: { increment: activity.xp },
      streak,
      streakSavedDay,
      longestStreak: Math.max(streak, profile.longestStreak),
      lastActiveDay: today,
    },
  });
  const increments = {
    xp: activity.xp,
    seconds: activity.seconds ?? 0,
    lessons: activity.lessons ?? 0,
    wordsReviewed: activity.wordsReviewed ?? 0,
  };
  const goal = await tx.dailyGoal.upsert({
    where: { userId_day: { userId, day: today } },
    create: { userId, day: today, goalXp: profile.dailyGoalXp, ...increments },
    update: {
      xp: { increment: increments.xp },
      seconds: { increment: increments.seconds },
      lessons: { increment: increments.lessons },
      wordsReviewed: { increment: increments.wordsReviewed },
    },
  });
  if (!goal.metAt && goal.xp >= goal.goalXp) {
    await tx.dailyGoal.update({ where: { userId_day: { userId, day: today } }, data: { metAt: new Date() } });
  }
  if (activity.xp > 0) {
    await tx.xpEvent.create({ data: { userId, amount: activity.xp, reason: activity.reason, refId: activity.refId } });
  }
}

async function lifetimeMetrics(userId: string): Promise<Record<Metric, number>> {
  const done = (kind: "LISTENING" | "READING") =>
    db.learningSession.count({ where: { userId, kind, completedAt: { not: null } } });
  const [profile, lessons, words, perfect, exams, listening, reading, writing, speaking, totals] = await Promise.all([
    db.userProfile.findUniqueOrThrow({ where: { userId } }),
    db.userProgress.count({ where: { userId, status: "COMPLETED" } }),
    db.userVocabulary.count({ where: { userId, repetitions: { gte: 2 } } }),
    db.learningSession.count({ where: { userId, score: 100 } }),
    db.testResult.count({ where: { userId, passed: true, assessment: { kind: { in: ["UNIT_EXAM", "LEVEL_EXAM"] } } } }),
    done("LISTENING"),
    done("READING"),
    db.writingSubmission.count({ where: { userId, score: { not: null } } }),
    db.speakingSession.count({ where: { userId, endedAt: { not: null }, overall: { not: null } } }),
    db.dailyGoal.aggregate({ where: { userId }, _sum: { seconds: true, wordsReviewed: true } }),
  ]);
  return {
    LESSONS_COMPLETED: lessons,
    STREAK_DAYS: profile.longestStreak,
    WORDS_LEARNED: words,
    XP_TOTAL: profile.xp,
    PERFECT_SCORES: perfect,
    EXAMS_PASSED: exams,
    LISTENING_DONE: listening,
    READING_DONE: reading,
    WRITING_DONE: writing,
    SPEAKING_DONE: speaking,
    MINUTES: Math.floor((totals._sum.seconds ?? 0) / 60),
    WORDS_REVIEWED: totals._sum.wordsReviewed ?? 0,
  };
}

/** Grants newly reached badges and returns them. Safe to call after any activity. */
export async function grantAchievements(userId: string) {
  const open = await db.achievement.findMany({ where: { users: { none: { userId } } }, orderBy: { order: "asc" } });
  if (open.length === 0) return [];
  const metrics = await lifetimeMetrics(userId);
  const earned = open.filter((a) => metrics[a.metric] >= a.threshold);
  for (const badge of earned) {
    await db.$transaction(async (tx) => {
      const { count } = await tx.userAchievement.createMany({
        data: { userId, achievementId: badge.id },
        skipDuplicates: true,
      });
      if (count > 0 && badge.xpReward > 0) {
        await tx.userProfile.update({ where: { userId }, data: { xp: { increment: badge.xpReward } } });
        await tx.xpEvent.create({ data: { userId, amount: badge.xpReward, reason: "achievement", refId: badge.id } });
      }
    });
  }
  return earned.map(({ code, titleKa, icon, xpReward }) => ({ code, titleKa, icon, xpReward }));
}

export async function listAchievements(userId: string) {
  const [badges, metrics] = await Promise.all([
    db.achievement.findMany({ orderBy: { order: "asc" }, include: { users: { where: { userId } } } }),
    lifetimeMetrics(userId),
  ]);
  return badges.map(({ users, ...badge }) => ({
    ...badge,
    earnedAt: users[0]?.earnedAt ?? null,
    progress: Math.min(metrics[badge.metric], badge.threshold),
  }));
}

async function challengeProgress(userId: string, metric: Metric, from: Date, timezone: string) {
  const days = await db.dailyGoal.findMany({ where: { userId, day: { gte: from } } });
  const sum = (pick: (d: (typeof days)[number]) => number) => days.reduce((total, d) => total + pick(d), 0);
  // Session counters are timestamps, so shift the local day boundary back to UTC generously and filter by local day.
  const sessionsSince = async (where: object) => {
    const rows = await db.learningSession.findMany({
      where: { userId, completedAt: { gte: addDays(from, -1) }, ...where },
      select: { completedAt: true },
    });
    return rows.filter((r) => localDay(timezone, r.completedAt!) >= from).length;
  };
  switch (metric) {
    case "LESSONS_COMPLETED":
      return sum((d) => d.lessons);
    case "MINUTES":
      return Math.floor(sum((d) => d.seconds) / 60);
    case "WORDS_REVIEWED":
      return sum((d) => d.wordsReviewed);
    case "XP_TOTAL":
      return sum((d) => d.xp);
    case "STREAK_DAYS":
      return days.filter((d) => d.metAt).length;
    case "LISTENING_DONE":
      return sessionsSince({ kind: "LISTENING" });
    case "READING_DONE":
      return sessionsSince({ kind: "READING" });
    case "PERFECT_SCORES":
      return sessionsSince({ score: 100 });
    default:
      return 0;
  }
}

export async function listChallenges(userId: string, timezone: string) {
  const today = localDay(timezone);
  const starts = { DAILY: today, WEEKLY: weekStart(today) };
  const challenges = await db.challenge.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    include: { users: { where: { userId, periodStart: { in: [starts.DAILY, starts.WEEKLY] } } } },
  });
  return Promise.all(
    challenges.map(async ({ users, ...challenge }) => {
      const periodStart = starts[challenge.period];
      const progress = await challengeProgress(userId, challenge.metric, periodStart, timezone);
      return {
        ...challenge,
        progress: Math.min(progress, challenge.target),
        claimed: users.some((u) => u.periodStart.getTime() === periodStart.getTime()),
      };
    }),
  );
}

export async function claimChallenge(userId: string, timezone: string, challengeId: string) {
  const challenge = (await listChallenges(userId, timezone)).find((c) => c.id === challengeId);
  if (!challenge) throw notFound("გამოწვევა ვერ მოიძებნა");
  if (challenge.progress < challenge.target) throw conflict("გამოწვევა ჯერ არ დასრულებულა");
  const today = localDay(timezone);
  const periodStart = challenge.period === "DAILY" ? today : weekStart(today);
  await db.$transaction(async (tx) => {
    const { count } = await tx.userChallenge.createMany({ data: { userId, challengeId, periodStart }, skipDuplicates: true });
    if (count === 0) throw conflict("ჯილდო უკვე აღებულია");
    await tx.userProfile.update({ where: { userId }, data: { xp: { increment: challenge.xpReward } } });
    await tx.xpEvent.create({ data: { userId, amount: challenge.xpReward, reason: "challenge", refId: challengeId } });
  });
  return { xp: challenge.xpReward };
}

export async function weeklyLeaderboard(userId: string, timezone: string) {
  const from = weekStart(localDay(timezone));
  const totals = await db.xpEvent.groupBy({
    by: ["userId"],
    where: { createdAt: { gte: from }, user: { isActive: true, profile: { showOnLeaderboard: true } } },
    _sum: { amount: true },
    orderBy: { _sum: { amount: "desc" } },
    take: 20,
  });
  const profiles = await db.userProfile.findMany({ where: { userId: { in: totals.map((t) => t.userId) } } });
  const byId = new Map(profiles.map((p) => [p.userId, p]));
  return totals.map((t, index) => ({
    place: index + 1,
    name: byId.get(t.userId)?.displayName ?? "",
    level: byId.get(t.userId)?.currentLevel ?? "A1",
    xp: t._sum.amount ?? 0,
    isMe: t.userId === userId,
  }));
}
