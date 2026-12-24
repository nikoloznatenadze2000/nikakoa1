import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { addDays, localDay, weekStart } from "@/lib/dates";
import { inviteFrom, MAX_FRIENDS, SHARED_GOALS } from "@/lib/friends";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { conflict, notFound } from "../errors";

export const addFriendInput = z.object({ code: z.string().max(40) });
export const sharedGoalInput = z.object({ weeklyXp: z.literal(SHARED_GOALS) });

const newCode = () => randomBytes(8).toString("base64url");
const ofUser = (userId: string) => ({ OR: [{ aId: userId }, { bId: userId }] });

/** The code in the learner's invitation link, made the first time it is needed. */
export async function friendCode(userId: string): Promise<string> {
  await db.userProfile.updateMany({ where: { userId, friendCode: null }, data: { friendCode: newCode() } });
  return (await db.userProfile.findUniqueOrThrow({ where: { userId }, select: { friendCode: true } })).friendCode!;
}

/** Makes the old link useless. Friends already added stay. */
export async function resetFriendCode(userId: string) {
  await db.userProfile.update({ where: { userId }, data: { friendCode: newCode() } });
}

/** Who sent the invitation. Everyone with the link can see the name, and nothing else. */
export async function inviter(code: string) {
  if (!inviteFrom(code)) return null;
  return db.userProfile.findFirst({ where: { friendCode: code, user: { isActive: true } }, select: { userId: true, displayName: true } });
}

/** The sender agreed by sharing the link, the one who opens it by pressing the button. */
export async function addFriend(userId: string, code: string) {
  const from = await inviter(code);
  if (!from) throw notFound("მოწვევის ბმული აღარ მუშაობს. სთხოვე მეგობარს ახალი.");
  if (from.userId === userId) throw conflict("ეს შენი ბმულია. გაუგზავნე მეგობარს.");
  const [aId, bId] = [userId, from.userId].sort() as [string, string];
  if (await db.friendship.findUnique({ where: { aId_bId: { aId, bId } } })) return;
  if ((await db.friendship.count({ where: ofUser(userId) })) >= MAX_FRIENDS) throw conflict(`მაქსიმუმ ${MAX_FRIENDS} მეგობარი შეგიძლია დაამატო.`);
  if ((await db.friendship.count({ where: ofUser(from.userId) })) >= MAX_FRIENDS) throw conflict("შენს მეგობარს სიაში ადგილი აღარ აქვს.");
  await db.friendship.createMany({ data: { aId, bId }, skipDuplicates: true });
}

export async function removeFriend(userId: string, id: string) {
  const { count } = await db.friendship.deleteMany({ where: { id, ...ofUser(userId) } });
  if (count === 0) throw notFound();
}

export async function setSharedGoal(userId: string, id: string, weeklyXp: number) {
  const { count } = await db.friendship.updateMany({ where: { id, ...ofUser(userId) }, data: { weeklyXp } });
  if (count === 0) throw notFound();
}

/** Friends with the XP both earned since Monday. */
export async function listFriends(user: CurrentUser) {
  const person = { select: { id: true, isActive: true, profile: { select: { displayName: true, currentLevel: true } } } };
  const rows = await db.friendship.findMany({ where: ofUser(user.id), orderBy: { createdAt: "asc" }, include: { a: person, b: person } });
  const pairs = rows.map((r) => ({ id: r.id, weeklyXp: r.weeklyXp, friend: r.aId === user.id ? r.b : r.a })).filter((p) => p.friend.isActive);
  const from = weekStart(localDay(user.profile.timezone));
  const sums = await db.dailyGoal.groupBy({
    by: ["userId"],
    where: { userId: { in: [user.id, ...pairs.map((p) => p.friend.id)] }, day: { gte: from, lt: addDays(from, 7) } },
    _sum: { xp: true },
  });
  const xp = new Map(sums.map((s) => [s.userId, s._sum.xp ?? 0]));
  const mine = xp.get(user.id) ?? 0;
  return pairs.map(({ id, weeklyXp, friend }) => {
    const theirs = xp.get(friend.id) ?? 0;
    return { id, weeklyXp, name: friend.profile?.displayName ?? "", level: friend.profile?.currentLevel ?? "A1", mine, theirs, together: mine + theirs };
  });
}
