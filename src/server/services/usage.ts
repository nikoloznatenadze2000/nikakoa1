import { localDay } from "@/lib/dates";
import { limitsFor } from "@/lib/plans";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { planLimit } from "../errors";

export type UsageKey = "lesson" | "aiSession" | "aiMessage" | "aiReview" | "aiFace";

const LIMIT_FIELD = {
  lesson: "lessonsPerDay",
  aiSession: "aiSessionsPerDay",
  aiMessage: "aiMessagesPerDay",
  aiReview: "aiReviewsPerDay",
  aiFace: "aiFacesPerDay",
} as const;

const MESSAGE: Record<UsageKey, string> = {
  lesson: "დღევანდელი უფასო გაკვეთილები ამოიწურა. დაბრუნდი ხვალ ან გადადი პრემიუმზე.",
  aiSession: "დღევანდელი AI საუბრების ლიმიტი ამოიწურა.",
  aiMessage: "დღევანდელი AI შეტყობინებების ლიმიტი ამოიწურა.",
  aiReview: "დღევანდელი AI შეფასებების ლიმიტი ამოიწურა.",
  aiFace: "დღევანდელი ვიდეოსაუბრების ლიმიტი ამოიწურა.",
};

type Actor = Pick<CurrentUser, "id" | "tier" | "profile">;

export async function usageToday(user: Actor, key: UsageKey) {
  const day = localDay(user.profile.timezone);
  const row = await db.usageCounter.findUnique({ where: { userId_day_key: { userId: user.id, day, key } } });
  return { used: row?.count ?? 0, limit: limitsFor(user.tier, user.profile.talksPerDay)[LIMIT_FIELD[key]] };
}

/** Counts one use, or throws when the plan's daily allowance is spent. */
export async function consume(user: Actor, key: UsageKey) {
  const day = localDay(user.profile.timezone);
  const limit = limitsFor(user.tier, user.profile.talksPerDay)[LIMIT_FIELD[key]];
  const row = await db.usageCounter.upsert({
    where: { userId_day_key: { userId: user.id, day, key } },
    create: { userId: user.id, day, key, count: 1 },
    update: { count: { increment: 1 } },
  });
  if (limit !== null && row.count > limit) {
    await refund(user, key);
    throw planLimit(MESSAGE[key]);
  }
}

/** Gives the use back when the work behind it failed. */
export async function refund(user: Actor, key: UsageKey) {
  await db.usageCounter.updateMany({
    where: { userId: user.id, day: localDay(user.profile.timezone), key, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}
