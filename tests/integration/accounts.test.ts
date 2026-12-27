import { afterAll, describe, expect, it } from "vitest";
import { hashPassword } from "@/server/auth/password";
import { db } from "@/server/db";
import { deleteAccount } from "@/server/services/accounts";
import { reportReply } from "@/server/services/speaking";
import { createLearner, removeLearners } from "../support/learner";

afterAll(removeLearners);

const password = "learn-english-1";
const withPassword = async (role?: "ADMIN") => {
  const user = await createLearner({ role });
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } });
  return user;
};
const talk = (userId: string) =>
  db.speakingSession.create({ data: { userId, mode: "FREE", topic: "Free conversation about: tea", cefr: "A1", messages: { create: [{ role: "ASSISTANT", text: "Hello!" }, { role: "USER", text: "Hi." }] } } });

describe("deleting an account", () => {
  it("needs the right password, then removes everything about the learner", async () => {
    const [user, admin] = [await withPassword(), await createLearner({ role: "ADMIN" })];
    const { id } = await talk(user.id);
    await db.auditLog.create({ data: { actorId: admin.id, action: "update", entity: "users", entityId: user.id, detail: { displayName: "ნინო" } } });
    await expect(deleteAccount(user, { password: "wrong" })).rejects.toMatchObject({ status: 400 });
    expect(await db.user.count({ where: { id: user.id } })).toBe(1);
    await deleteAccount(user, { password });
    expect(await db.user.count({ where: { id: user.id } })).toBe(0);
    expect(await db.speakingMessage.count({ where: { sessionId: id } })).toBe(0);
    expect(await db.auditLog.count({ where: { entity: "users", entityId: user.id } })).toBe(0);
  });

  it("is refused to an administrator", async () => {
    const admin = await withPassword("ADMIN");
    await expect(deleteAccount(admin, { password })).rejects.toMatchObject({ status: 400 });
    expect(await db.user.count({ where: { id: admin.id } })).toBe(1);
  });
});

describe("flagging an AI answer", () => {
  it("keeps the tutor's words once, and only from the learner's own talk", async () => {
    const [user, stranger] = [await createLearner(), await createLearner()];
    const { id } = await talk(user.id);
    await reportReply(user, id, { text: "Hello!" });
    await reportReply(user, id, { text: "Hello!" });
    const reports = await db.auditLog.findMany({ where: { action: "report", actorId: user.id } });
    expect(reports.map((r) => r.detail)).toEqual([{ title: "Hello!" }]);
    await expect(reportReply(user, id, { text: "Hi." })).rejects.toMatchObject({ status: 404 });
    await expect(reportReply(stranger, id, { text: "Hello!" })).rejects.toMatchObject({ status: 404 });
    await db.auditLog.deleteMany({ where: { id: { in: reports.map((r) => r.id) } } });
  });
});
