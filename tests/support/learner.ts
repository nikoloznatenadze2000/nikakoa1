import { randomUUID } from "node:crypto";
import type { Cefr, PlanTier, Role } from "@/generated/prisma/enums";
import type { CurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";

const created: string[] = [];

export async function createLearner(options: { level?: Cefr; tier?: PlanTier; role?: Role } = {}): Promise<CurrentUser> {
  const user = await db.user.create({
    data: {
      email: `${randomUUID()}@test.local`,
      passwordHash: "not-a-real-hash",
      role: options.role,
      profile: { create: { displayName: "ტესტი", currentLevel: options.level } },
      subscription: { create: { tier: options.tier } },
    },
    include: { profile: true, subscription: true },
  });
  created.push(user.id);
  return { id: user.id, email: user.email, emailConfirmed: false, phone: null, role: user.role, sessionId: "test", profile: user.profile!, subscription: user.subscription, tier: options.tier ?? "FREE" };
}

/** Removes the accounts a test file created; everything they did goes with them. */
export const removeLearners = () => db.user.deleteMany({ where: { id: { in: created } } });

/** The response the player would send for a right (or wrong) answer. */
export async function answerFor(questionId: string, correct = true): Promise<string> {
  const q = await db.question.findUniqueOrThrow({ where: { id: questionId }, include: { answers: true, exercise: true } });
  const { type } = q.exercise;
  if (type === "WRITE_PARAGRAPH" || type === "SPEAKING_QUESTION") return correct ? q.answers[0]!.text : "no";
  if (type === "PRONUNCIATION") return correct ? q.prompt : "something else entirely";
  const right = q.answers.find((a) => a.isCorrect)!;
  const wrong = q.answers.find((a) => !a.isCorrect);
  const picksOption = ["MULTIPLE_CHOICE", "LISTEN_SELECT", "READ_ANSWER", "MATCH_PICTURE", "MATCH_DEFINITION"].includes(type) || (["FILL_BLANK", "COMPLETE_CONVERSATION"].includes(type) && wrong);
  if (picksOption) return correct ? right.id : (wrong?.id ?? "nothing");
  return correct ? right.text : "wrong answer";
}
