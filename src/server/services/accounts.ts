import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { georgianMobile, isEmail } from "@/lib/contact";
import { hashPassword, verifyPassword } from "../auth/password";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { AppError, badRequest, conflict } from "../errors";

export const email = z.string().trim().toLowerCase().max(254).pipe(z.email("ელფოსტა არასწორია"));
export const phone = z.string().max(40).transform((value, ctx) => {
  const number = georgianMobile(value);
  if (!number) ctx.addIssue({ code: "custom", message: "შეიყვანე ქართული მობილურის ნომერი, მაგალითად 555 12 34 56" });
  return number ?? z.NEVER;
});
export const newPassword = z.string().min(8, "პაროლი მინიმუმ 8 სიმბოლო უნდა იყოს").max(128, "პაროლი ძალიან გრძელია");
const cefr = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);

export function isTimezone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
const goal = z.enum(["EXAM", "WORK", "TRAVEL", "PERSONAL"]);
const timezone = z.string().max(64).refine(isTimezone, "დროის სარტყელი არასწორია");
const displayName = z.string().trim().min(2, "სახელი მინიმუმ 2 სიმბოლო უნდა იყოს").max(40, "სახელი ძალიან გრძელია");

const signUp = z.object({
  displayName,
  currentLevel: cefr.default("A1"),
  goal: goal.optional(),
  timezone: timezone.optional().catch(undefined),
});

export const registerInput = signUp
  .extend({ email: email.optional(), phone: phone.optional(), password: newPassword })
  .refine((input) => !input.email !== !input.phone, { path: ["email"], message: "შეიყვანე ელფოსტა ან ტელეფონის ნომერი" });

/** What is needed to create the account once its email or number is confirmed. Holds no plain password. */
export const pendingSignUp = signUp.extend({ passwordHash: z.string() });

export async function toSignUp({ password, displayName, currentLevel, goal, timezone }: z.infer<typeof registerInput>): Promise<z.infer<typeof pendingSignUp>> {
  return { displayName, currentLevel, goal, timezone, passwordHash: await hashPassword(password) };
}

export const contactTaken = (contact: string) => conflict(isEmail(contact) ? "ამ ელფოსტით ანგარიში უკვე არსებობს" : "ამ ნომრით ანგარიში უკვე არსებობს");

/** Two people can claim the same address at once; the database lets one through. */
export async function claimContact<T>(contact: string, work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw contactTaken(contact);
    throw error;
  }
}

export function createAccount(contact: string, { passwordHash, ...profile }: z.infer<typeof pendingSignUp>, confirmed: boolean) {
  return claimContact(contact, () =>
    db.user.create({
      data: {
        ...(isEmail(contact) ? { email: contact, emailVerifiedAt: confirmed ? new Date() : null } : { phone: contact }),
        passwordHash,
        profile: { create: profile },
        subscription: { create: {} },
      },
    }),
  );
}

export const loginInput = z.object({ login: z.string().trim().toLowerCase().min(1, "შეიყვანე ელფოსტა ან ნომერი").max(254), password: z.string().min(1, "შეიყვანე პაროლი").max(128) });

/** The same account whichever way its number was typed. */
export const loginContact = (login: string) => (isEmail(login) ? login : (georgianMobile(login) ?? login));

export async function authenticate(input: z.infer<typeof loginInput>) {
  const contact = loginContact(input.login);
  const user = await db.user.findUnique({ where: isEmail(contact) ? { email: contact } : { phone: contact } });
  const valid = await verifyPassword(user?.passwordHash ?? null, input.password);
  if (!user || !valid) throw new AppError(401, "BAD_CREDENTIALS", "ელფოსტა, ნომერი ან პაროლი არასწორია");
  if (!user.isActive) throw new AppError(403, "DISABLED", "ანგარიში შეჩერებულია");
  return user;
}

export const passwordInput = z.object({ current: z.string().min(1, "შეიყვანე მიმდინარე პაროლი").max(128), next: newPassword });

/** Changing the password signs out every other device. */
export async function changePassword(userId: string, sessionId: string, input: z.infer<typeof passwordInput>) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(user.passwordHash, input.current))) throw badRequest("მიმდინარე პაროლი არასწორია");
  const passwordHash = await hashPassword(input.next);
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { passwordHash } }),
    db.authSession.deleteMany({ where: { userId, id: { not: sessionId } } }),
  ]);
}

export const deleteInput = z.object({ password: z.string().min(1, "შეიყვანე პაროლი").max(128) });

/** Removes the account and everything the learner did. An administrator could lock everyone out of the panel, so theirs stays. */
export async function deleteAccount(user: Pick<CurrentUser, "id" | "role">, input: z.infer<typeof deleteInput>) {
  if (user.role === "ADMIN") throw badRequest("ადმინისტრატორის ანგარიში აქედან არ იშლება");
  const { passwordHash } = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await verifyPassword(passwordHash, input.password))) throw badRequest("პაროლი არასწორია");
  await db.$transaction([
    // The log of admin changes names the learner and is not tied to the account by the database.
    db.auditLog.deleteMany({ where: { entity: "users", entityId: user.id } }),
    db.user.delete({ where: { id: user.id } }),
  ]);
}

export const profileInput = z
  .object({
    displayName,
    currentLevel: cefr,
    goal,
    examDay: z.iso
      .date()
      .transform((day) => new Date(`${day}T00:00:00Z`))
      .refine((day) => day.getTime() > Date.now() - 2 * 86_400_000 && day.getTime() < Date.now() + 800 * 86_400_000, "აირჩიე მომავალი თარიღი")
      .nullable(),
    accent: z.enum(["US", "GB"]),
    timezone,
    dailyGoalXp: z.number().int().min(10).max(1000),
    weeklyGoalDays: z.number().int().min(1).max(7),
    showOnLeaderboard: z.boolean(),
  })
  .partial();
