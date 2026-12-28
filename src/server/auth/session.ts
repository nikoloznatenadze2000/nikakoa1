import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { effectiveTier } from "@/lib/plans";
import { db } from "../db";
import { env } from "../env";

const COOKIE = "lp_session";
const LIFETIME_DAYS = 30;
const RENEW_BELOW_DAYS = 15;
const DAY = 86_400_000;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** The cookie outlives the session on purpose: the database decides when a session ends, and active learners are renewed there. */
async function setCookie(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env().APP_URL.startsWith("https://"),
    path: "/",
    maxAge: 400 * 86_400,
  });
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + LIFETIME_DAYS * DAY);
  const userAgent = (await headers()).get("user-agent")?.slice(0, 200);
  await db.$transaction([
    db.authSession.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } }),
    db.authSession.create({ data: { id: hashToken(token), userId, expiresAt, userAgent } }),
  ]);
  await setCookie(token);
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.authSession.deleteMany({ where: { id: hashToken(token) } });
  jar.delete(COOKIE);
}

/** Deduplicated per request. Returns null for missing, expired or disabled accounts. */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.authSession.findUnique({
    where: { id: hashToken(token) },
    include: { user: { include: { profile: true, subscription: true } } },
  });
  if (!session || session.expiresAt < new Date() || !session.user.isActive || !session.user.profile) return null;

  if (session.expiresAt.getTime() - Date.now() < RENEW_BELOW_DAYS * DAY) {
    await db.authSession.updateMany({
      where: { id: session.id },
      data: { expiresAt: new Date(Date.now() + LIFETIME_DAYS * DAY) },
    });
  }
  const { user } = session;
  if (!user.lastSeenAt || Date.now() - user.lastSeenAt.getTime() > 5 * 60_000) {
    await db.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });
  }
  return {
    id: user.id,
    email: user.email,
    emailConfirmed: user.emailVerifiedAt !== null,
    phone: user.phone,
    role: user.role,
    sessionId: session.id,
    profile: user.profile!,
    subscription: user.subscription,
    tier: effectiveTier(user.subscription),
  };
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirect("/login");
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/learn");
  return user;
}
