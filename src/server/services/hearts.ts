import "server-only";
import type { SessionKind } from "@/generated/prisma/enums";
import { changeHearts, heartsNow, type Hearts } from "@/lib/hearts";
import type { CurrentUser } from "../auth/session";
import type { Tx } from "../db";
import { AppError } from "../errors";

/** Finishing one of these brings a heart back, so a learner who ran out always has something useful to do. */
export const EARNS_HEART: SessionKind[] = ["MISTAKES", "GRAMMAR_PRACTICE", "LISTENING", "READING", "FILM"];

/** Null for learners whose hearts never run out. */
export const heartsOf = (user: CurrentUser): Hearts | null => (user.tier === "PREMIUM" ? null : heartsNow(user.profile));

export const noHearts = () => new AppError(403, "NO_HEARTS", "გულები დაგიმთავრდა. დაელოდე ან ივარჯიშე და დაიბრუნე.");

async function change(tx: Tx, userId: string, delta: number): Promise<number> {
  // Locked, so that two answers sent at once cannot spend the same heart.
  await tx.$queryRaw`SELECT 1 FROM "UserProfile" WHERE "userId" = ${userId} FOR UPDATE`;
  const profile = await tx.userProfile.findUniqueOrThrow({ where: { userId } });
  const data = changeHearts(profile, delta);
  await tx.userProfile.update({ where: { userId }, data });
  return data.hearts;
}

export const loseHeart = (tx: Tx, userId: string) => change(tx, userId, -1);
export const earnHeart = (tx: Tx, userId: string) => change(tx, userId, 1);
