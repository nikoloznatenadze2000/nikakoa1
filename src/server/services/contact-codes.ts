import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { z } from "zod";
import { CODE_LENGTH, CODE_MINUTES, formatContact, isEmail } from "@/lib/contact";
import { hashPassword } from "../auth/password";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { AppError, badRequest, unavailable } from "../errors";
import { emailEnabled, sendCode, smsEnabled } from "../messages";
import { rateLimit } from "../rate-limit";
import { claimContact, contactTaken, createAccount, email, loginContact, loginInput, newPassword, pendingSignUp, phone, registerInput, toSignUp } from "./accounts";

const MAX_TRIES = 5;
const expired = () => badRequest("კოდს ვადა გაუვიდა. მოითხოვე ახალი.");

const hashCode = (id: string, code: string) => createHash("sha256").update(`${id}:${code}`).digest("hex");
const freshCode = (id: string) => {
  const code = String(randomInt(10 ** CODE_LENGTH)).padStart(CODE_LENGTH, "0");
  return { code, data: { codeHash: hashCode(id, code), tries: 0, expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000) } };
};

/** Every message costs money and lands with someone who may not have asked for it. */
const limitSending = (contact: string) => rateLimit(`code:${contact}`, 5, 3600);

async function assertFree(contact: string, userId?: string) {
  const owner = await db.user.findUnique({ where: isEmail(contact) ? { email: contact } : { phone: contact }, select: { id: true } });
  if (owner && owner.id !== userId) throw contactTaken(contact);
}

async function start(contact: string, purpose: { userId: string; reset?: boolean } | { signUp: z.infer<typeof pendingSignUp> }) {
  await limitSending(contact);
  const id = randomBytes(24).toString("base64url");
  const { code, data } = freshCode(id);
  // Unfinished sign-ups hold a name and an address, so they are not kept.
  await db.contactCode.deleteMany({ where: { expiresAt: { lt: new Date(Date.now() - 3_600_000) } } });
  await db.contactCode.create({ data: { id, contact, ...data, ...purpose } });
  await sendCode(contact, code);
  return { confirm: id, sentTo: formatContact(contact) };
}

/** Creates the account at once, or sends a code when the address can be confirmed. */
export async function register(input: z.infer<typeof registerInput>) {
  if (input.phone && !smsEnabled()) throw unavailable("ნომრით რეგისტრაცია ჯერ არ არის ჩართული. დარეგისტრირდი ელფოსტით.");
  const contact = (input.email ?? input.phone)!;
  await assertFree(contact);
  const signUp = await toSignUp(input);
  if (input.email && !emailEnabled()) return { user: await createAccount(contact, signUp, false) };
  return { pending: await start(contact, { signUp }) };
}

export const contactInput = z.union([z.object({ email }), z.object({ phone })]);

/** A signed-in learner confirms their email, or adds the contact they registered without. */
export async function addContact(user: Pick<CurrentUser, "id" | "emailConfirmed" | "phone">, input: z.infer<typeof contactInput>) {
  const contact = "email" in input ? input.email : input.phone;
  if ("email" in input ? user.emailConfirmed : user.phone) throw badRequest("ეს უკვე დადასტურებულია");
  if (!("email" in input ? emailEnabled() : smsEnabled())) throw unavailable("დადასტურება ჯერ არ არის ჩართული");
  await assertFree(contact, user.id);
  return start(contact, { userId: user.id });
}

export const resendInput = z.object({ id: z.string().max(64) });

export async function resendCode({ id }: z.infer<typeof resendInput>) {
  const row = await db.contactCode.findUnique({ where: { id } });
  if (!row) throw badRequest("დაიწყე თავიდან: მონაცემები ხელახლა შეიყვანე.");
  await limitSending(row.contact);
  const { code, data } = freshCode(id);
  await db.contactCode.updateMany({ where: { id }, data });
  await sendCode(row.contact, code);
}

export const confirmInput = resendInput.extend({ code: z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().length(CODE_LENGTH, `კოდი ${CODE_LENGTH} ციფრია`)) });

/** Checks a code and uses it up. A code sent for a new password works for nothing else, and the other way round. */
async function takeCode({ id, code }: z.infer<typeof confirmInput>, reset: boolean, currentUserId?: string) {
  // Counting first, in one statement, so that parallel guesses cannot exceed the limit.
  const { count } = await db.contactCode.updateMany({ where: { id, reset, tries: { lt: MAX_TRIES }, expiresAt: { gt: new Date() } }, data: { tries: { increment: 1 } } });
  if (count === 0) throw expired();
  const row = await db.contactCode.findUnique({ where: { id } });
  if (!row || (!reset && row.userId && row.userId !== currentUserId)) throw expired();
  if (row.codeHash !== hashCode(id, code)) throw badRequest("კოდი არასწორია");
  // Whoever removes the row uses the code; a second press finds nothing.
  if ((await db.contactCode.deleteMany({ where: { id } })).count === 0) throw expired();
  return row;
}

/** Returns the new account's id, or null when a signed-in learner confirmed a contact. */
export async function confirmCode(currentUserId: string | undefined, input: z.infer<typeof confirmInput>): Promise<string | null> {
  const row = await takeCode(input, false, currentUserId);
  const { contact, userId } = row;
  if (!userId) return (await createAccount(contact, pendingSignUp.parse(row.signUp), true)).id;
  await claimContact(contact, () => db.user.update({ where: { id: userId }, data: isEmail(contact) ? { email: contact, emailVerifiedAt: new Date() } : { phone: contact } }));
  return null;
}

export const resetInput = loginInput.pick({ login: true });

/** Sends a code to a learner who forgot the password. */
export async function startReset({ login }: z.infer<typeof resetInput>) {
  const contact = loginContact(login);
  const byEmail = isEmail(contact);
  if (!(byEmail ? emailEnabled() : smsEnabled())) throw unavailable(byEmail ? "წერილების გაგზავნა ჯერ არ არის ჩართული" : "SMS-ის გაგზავნა ჯერ არ არის ჩართული. შეიყვანე ელფოსტა.");
  const user = await db.user.findUnique({ where: byEmail ? { email: contact } : { phone: contact }, select: { id: true, isActive: true } });
  // Registration already tells whether an address is taken, so a plain answer gives nothing more away.
  if (!user) throw badRequest(byEmail ? "ამ ელფოსტით ანგარიში ვერ მოიძებნა" : "ამ ნომრით ანგარიში ვერ მოიძებნა");
  if (!user.isActive) throw new AppError(403, "DISABLED", "ანგარიში შეჩერებულია");
  return start(contact, { userId: user.id, reset: true });
}

export const finishResetInput = confirmInput.extend({ password: newPassword });

/** Sets the new password and signs out every device. Returns the account's id. */
export async function finishReset({ password, ...input }: z.infer<typeof finishResetInput>): Promise<string> {
  const { contact, userId } = await takeCode(input, true);
  const byEmail = isEmail(contact);
  const passwordHash = await hashPassword(password);
  await db.$transaction(async (tx) => {
    // The address may have been changed since the code was sent. Reading the code proves that it is theirs.
    const { count } = await tx.user.updateMany({
      where: { id: userId!, isActive: true, ...(byEmail ? { email: contact } : { phone: contact }) },
      data: { passwordHash, ...(byEmail ? { emailVerifiedAt: new Date() } : {}) },
    });
    if (count === 0) throw expired();
    await tx.authSession.deleteMany({ where: { userId: userId! } });
    await tx.contactCode.deleteMany({ where: { userId: userId! } });
  });
  return userId!;
}
