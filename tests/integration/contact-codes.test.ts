import { randomInt, randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { createLearner, removeLearners } from "../support/learner";
import { startMessageStub } from "../support/message-stub";

let stub: Awaited<ReturnType<typeof startMessageStub>>;
let codes: typeof import("@/server/services/contact-codes");
let accounts: typeof import("@/server/services/accounts");

const used: string[] = [];
const keep = (contact: string) => (used.push(contact), contact);
const newEmail = () => keep(`${randomUUID()}@test.local`);
const newPhone = () => keep(`+9955${randomInt(1e7, 1e8)}`);
const short = (phone: string) => phone.replace("+995", "");
const input = (contact: { email?: string; phone?: string }) => accounts.registerInput.parse({ displayName: "ნინო", password: "learn-english-1", ...contact });
const wrong = (code: string) => (code === "000000" ? "000001" : "000000");

async function load(env: Record<string, string>) {
  for (const key of Object.keys(stub.env)) delete process.env[key];
  Object.assign(process.env, env);
  vi.resetModules();
  accounts = await import("@/server/services/accounts");
  codes = await import("@/server/services/contact-codes");
}

beforeAll(async () => {
  stub = await startMessageStub();
});
beforeEach(async () => {
  stub.answerWith(201);
  await load(stub.env);
});
afterAll(async () => {
  await stub.close();
  await db.contactCode.deleteMany({ where: { contact: { in: used } } });
  await db.user.deleteMany({ where: { OR: [{ email: { in: used } }, { phone: { in: used } }] } });
  await db.rateLimit.deleteMany({ where: { key: { in: used.map((c) => `code:${c}`) } } });
  await removeLearners();
});

describe("registering", () => {
  it("by email: the account appears only after the right code", async () => {
    const email = newEmail();
    const { pending } = await codes.register(input({ email: email.toUpperCase() }));
    expect(stub.sent.at(-1)).toMatchObject({ path: "/mail", key: "mail-key", to: email });
    expect(await db.user.count({ where: { email } })).toBe(0);
    const row = await db.contactCode.findUniqueOrThrow({ where: { id: pending!.confirm } });
    expect(JSON.stringify(row)).not.toContain("learn-english-1");
    expect(JSON.stringify(row)).not.toContain(stub.codeFor(email));

    const id = pending!.confirm;
    await expect(codes.confirmCode(undefined, { id, code: wrong(stub.codeFor(email)) })).rejects.toMatchObject({ status: 400 });
    const userId = await codes.confirmCode(undefined, { id, code: stub.codeFor(email) });
    const user = await db.user.findUniqueOrThrow({ where: { email }, include: { profile: true, subscription: true } });
    expect(user).toMatchObject({ id: userId, phone: null, emailVerifiedAt: expect.any(Date), profile: { displayName: "ნინო" }, subscription: { tier: "FREE" } });
    await expect(codes.confirmCode(undefined, { id, code: stub.codeFor(email) })).rejects.toMatchObject({ status: 400 });
    await expect(codes.register(input({ email }))).rejects.toMatchObject({ status: 409 });
  });

  it("by phone: then the number signs in however it is written", async () => {
    const phone = newPhone();
    const { pending } = await codes.register(input({ phone: short(phone) }));
    expect(stub.sent.at(-1)).toMatchObject({ path: "/sms", key: "sms-key", to: short(phone) });
    const id = await codes.confirmCode(undefined, { id: pending!.confirm, code: stub.codeFor(short(phone)) });
    expect(await db.user.findUniqueOrThrow({ where: { phone } })).toMatchObject({ id, email: null });
    for (const login of [phone, short(phone), `995 ${short(phone)}`]) {
      expect((await accounts.authenticate(accounts.loginInput.parse({ login, password: "learn-english-1" }))).id).toBe(id);
    }
    await expect(accounts.authenticate({ login: phone, password: "wrong" })).rejects.toMatchObject({ status: 401 });
  });

  it("needs exactly one contact", () => {
    expect(() => input({})).toThrow();
    expect(() => input({ email: "a@test.local", phone: "555123456" })).toThrow();
  });

  it("stops guessing after five tries, even in parallel, and a new code replaces the old", async () => {
    const email = newEmail();
    const { pending } = await codes.register(input({ email }));
    const id = pending!.confirm;
    const first = stub.codeFor(email);
    const guesses = await Promise.allSettled(Array.from({ length: 8 }, () => codes.confirmCode(undefined, { id, code: wrong(first) })));
    expect(guesses.filter((g) => g.status === "rejected" && g.reason.message === "კოდი არასწორია")).toHaveLength(5);
    await expect(codes.confirmCode(undefined, { id, code: first })).rejects.toMatchObject({ status: 400 });
    await codes.resendCode({ id });
    expect(await codes.confirmCode(undefined, { id, code: stub.codeFor(email) })).toBeTruthy();
  });

  it("refuses an expired code and limits messages to one address", async () => {
    const email = newEmail();
    const { pending } = await codes.register(input({ email }));
    const id = pending!.confirm;
    await db.contactCode.update({ where: { id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await expect(codes.confirmCode(undefined, { id, code: stub.codeFor(email) })).rejects.toMatchObject({ status: 400 });
    for (let i = 0; i < 4; i++) await codes.resendCode({ id });
    await expect(codes.resendCode({ id })).rejects.toMatchObject({ status: 429 });
  });

  it("says so when the message could not be sent", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stub.answerWith(401);
    await expect(codes.register(input({ email: newEmail() }))).rejects.toMatchObject({ status: 503, message: expect.stringMatching(/წერილი/) });
    await expect(codes.register(input({ phone: short(newPhone()) }))).rejects.toMatchObject({ status: 503, message: expect.stringMatching(/SMS/) });
  });

  it("works by email alone, unconfirmed, while no service is set", async () => {
    await load({});
    const email = newEmail();
    const { user } = await codes.register(input({ email }));
    expect(user).toMatchObject({ email, emailVerifiedAt: null });
    await expect(codes.register(input({ phone: short(newPhone()) }))).rejects.toMatchObject({ status: 503 });
  });
});

describe("a signed-in learner", () => {
  it("confirms the old email and adds a number, with a code only they can use", async () => {
    const [user, stranger] = [await createLearner(), await createLearner()];
    const byEmail = await codes.addContact(user, { email: user.email! });
    const code = stub.codeFor(user.email!);
    await expect(codes.confirmCode(stranger.id, { id: byEmail.confirm, code })).rejects.toMatchObject({ status: 400 });
    expect(await codes.confirmCode(user.id, { id: byEmail.confirm, code })).toBeNull();
    const phone = newPhone();
    const byPhone = await codes.addContact(user, { phone });
    await codes.confirmCode(user.id, { id: byPhone.confirm, code: stub.codeFor(short(phone)) });
    expect(await db.user.findUniqueOrThrow({ where: { id: user.id } })).toMatchObject({ phone, emailVerifiedAt: expect.any(Date) });

    await expect(codes.addContact(stranger, { phone })).rejects.toMatchObject({ status: 409 });
    await expect(codes.addContact({ ...user, emailConfirmed: true }, { email: newEmail() })).rejects.toMatchObject({ status: 400 });
  });
});

describe("a forgotten password", () => {
  const next = "a-new-password-2";
  const signIn = (login: string, password: string) => accounts.authenticate(accounts.loginInput.parse({ login, password }));

  it("is replaced with a code, which signs out every device", async () => {
    const { id: userId, email } = await createLearner();
    keep(email!);
    await db.authSession.create({ data: { id: randomUUID(), userId, expiresAt: new Date(Date.now() + 60_000) } });
    const { confirm: id } = await codes.startReset({ login: email! });
    const code = stub.codeFor(email!);
    await expect(codes.finishReset({ id, code: wrong(code), password: next })).rejects.toMatchObject({ status: 400 });
    expect(await db.authSession.count({ where: { userId } })).toBe(1);

    expect(await codes.finishReset({ id, code, password: next })).toBe(userId);
    expect((await signIn(email!, next)).emailVerifiedAt).toBeInstanceOf(Date);
    expect(await db.authSession.count({ where: { userId } })).toBe(0);
    await expect(codes.finishReset({ id, code, password: "another-one-3" })).rejects.toMatchObject({ status: 400 });
  });

  it("works by phone too", async () => {
    const { id: userId } = await createLearner();
    const phone = newPhone();
    await db.user.update({ where: { id: userId }, data: { phone } });
    const { confirm: id } = await codes.startReset({ login: short(phone) });
    await codes.finishReset({ id, code: stub.codeFor(short(phone)), password: next });
    expect(await signIn(phone, next)).toMatchObject({ id: userId, emailVerifiedAt: null });
  });

  it("keeps its codes apart from the other kinds", async () => {
    const user = await createLearner();
    keep(user.email!);
    const contact = await codes.addContact(user, { email: user.email! });
    await expect(codes.finishReset({ id: contact.confirm, code: stub.codeFor(user.email!), password: next })).rejects.toMatchObject({ status: 400 });
    const reset = await codes.startReset({ login: user.email! });
    await expect(codes.confirmCode(user.id, { id: reset.confirm, code: stub.codeFor(user.email!) })).rejects.toMatchObject({ status: 400 });
    const signUp = await codes.register(input({ email: newEmail() }));
    await expect(codes.finishReset({ id: signUp.pending!.confirm, code: stub.codeFor(used.at(-1)!), password: next })).rejects.toMatchObject({ status: 400 });
  });

  it("refuses an address the account no longer has, a disabled account and an unknown one", async () => {
    const user = await createLearner();
    const old = keep(user.email!);
    const { confirm: id } = await codes.startReset({ login: old });
    await db.user.update({ where: { id: user.id }, data: { email: newEmail() } });
    await expect(codes.finishReset({ id, code: stub.codeFor(old), password: next })).rejects.toMatchObject({ status: 400 });
    await expect(codes.startReset({ login: old })).rejects.toMatchObject({ status: 400 });
    await db.user.update({ where: { id: user.id }, data: { email: old, isActive: false } });
    await expect(codes.startReset({ login: old })).rejects.toMatchObject({ status: 403 });
    await load({});
    await expect(codes.startReset({ login: old })).rejects.toMatchObject({ status: 503 });
  });
});
