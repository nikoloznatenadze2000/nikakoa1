import "server-only";
import { randomInt } from "node:crypto";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { addDays, localDay } from "@/lib/dates";
import { contacts } from "@/lib/contact";
import { effectiveTier } from "@/lib/plans";
import { hashPassword } from "../../auth/password";
import type { CurrentUser } from "../../auth/session";
import { db } from "../../db";
import { badRequest, notFound } from "../../errors";
import { dailySeries, getHistory, skillPerformance } from "../progress";
import { audit } from "./audit";

const PAGE_SIZE = 25;

export async function listUsers(filter: { q?: string; show?: string; page: number }) {
  const digits = filter.q?.replace(/[\s()+-]/g, "").match(/^\d+$/)?.[0] ?? "";
  const where: Prisma.UserWhereInput = {
    ...(filter.q && { OR: [{ email: { contains: filter.q, mode: "insensitive" } }, ...(digits.length > 2 ? [{ phone: { contains: digits } }] : []), { profile: { displayName: { contains: filter.q, mode: "insensitive" } } }] }),
    ...(filter.show === "premium" && { subscription: { tier: "PREMIUM" } }),
    ...(filter.show === "admin" && { role: "ADMIN" }),
    ...(filter.show === "disabled" && { isActive: false }),
  };
  const [total, rows] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      include: { profile: true, subscription: true, _count: { select: { progress: { where: { status: "COMPLETED" } } } } },
      orderBy: { createdAt: "desc" },
      skip: (filter.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    rows: rows.map((u) => ({
      id: u.id, contact: contacts(u), name: u.profile?.displayName ?? "", role: u.role, isActive: u.isActive, tier: effectiveTier(u.subscription),
      level: u.profile?.currentLevel ?? null, xp: u.profile?.xp ?? 0, lessons: u._count.progress, lastSeenAt: u.lastSeenAt,
    })),
  };
}

export async function getStudent(id: string) {
  const user = await db.user.findUnique({ where: { id }, include: { profile: true, subscription: true } });
  if (!user?.profile) return null;
  const today = localDay(user.profile.timezone);
  const [activity, skills, history, lessons, words, mistakes, payments] = await Promise.all([
    dailySeries(id, addDays(today, -27), 28),
    skillPerformance(id),
    getHistory(id),
    db.userProgress.findMany({ where: { userId: id }, orderBy: { startedAt: "desc" }, take: 12, include: { lesson: { select: { titleKa: true, unit: { select: { titleKa: true, level: { select: { cefr: true } } } } } } } }),
    db.userVocabulary.count({ where: { userId: id, repetitions: { gte: 2 } } }),
    db.userMistake.findMany({ where: { userId: id, resolvedAt: null }, orderBy: { count: "desc" }, take: 6, include: { question: { include: { answers: { where: { isCorrect: true }, take: 1 } } } } }),
    db.payment.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  return { user, profile: user.profile, tier: effectiveTier(user.subscription), today: today.toISOString().slice(0, 10), activity, skills, history, lessons, words, mistakes, payments };
}

export const userInput = z
  .object({
    role: z.enum(["STUDENT", "ADMIN"]),
    isActive: z.boolean(),
    /** Months of Premium from today; 0 returns the account to Free, null grants it without an end date. */
    premiumMonths: z.number().int().min(0).max(60).nullable(),
    /** AI conversations a day for this learner alone; null follows the plan. */
    talksPerDay: z.number().int().min(1).max(50).nullable(),
  })
  .partial();

export async function updateUser(actor: CurrentUser, id: string, input: z.infer<typeof userInput>) {
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw notFound("მომხმარებელი ვერ მოიძებნა");
  if (id === actor.id && (input.isActive === false || input.role === "STUDENT")) throw badRequest("საკუთარ ანგარიშს ადმინის უფლებას ვერ ჩამოართმევ.");

  await db.$transaction(async (tx) => {
    if (input.role !== undefined || input.isActive !== undefined) await tx.user.update({ where: { id }, data: { role: input.role, isActive: input.isActive } });
    if (input.talksPerDay !== undefined) await tx.userProfile.update({ where: { userId: id }, data: { talksPerDay: input.talksPerDay } });
    if (input.isActive === false) await tx.authSession.deleteMany({ where: { userId: id } });
    if (input.premiumMonths !== undefined) {
      // The administrator's word replaces a paid subscription, so the saved card is not charged again.
      const months = input.premiumMonths;
      const end = months ? new Date() : null;
      end?.setMonth(end.getMonth() + months!);
      const data = { tier: months === 0 ? ("FREE" as const) : ("PREMIUM" as const), status: "ACTIVE" as const, startedAt: new Date(), currentPeriodEnd: end, provider: months === 0 ? null : "manual", nextChargeAt: null, failedCharges: 0 };
      await tx.subscription.upsert({ where: { userId: id }, create: { userId: id, ...data }, update: data });
    }
  });
  await audit(actor.id, "update", "users", id, input);
}

// No characters that are easy to mix up when a password is read out.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

/** Returns the new password once; only its hash is stored, and every device is signed out. */
export async function resetPassword(actor: CurrentUser, id: string) {
  if (id === actor.id) throw badRequest("საკუთარი პაროლი პროფილის გვერდიდან შეცვალე.");
  const password = Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  const passwordHash = await hashPassword(password);
  const { count } = await db.user.updateMany({ where: { id }, data: { passwordHash } });
  if (count === 0) throw notFound("მომხმარებელი ვერ მოიძებნა");
  await db.authSession.deleteMany({ where: { userId: id } });
  await audit(actor.id, "reset-password", "users", id);
  return { password };
}
