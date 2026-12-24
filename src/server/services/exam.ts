import "server-only";
import { z } from "zod";
import { EXAM_PAPERS, findTask } from "../../../content/exam";
import { db } from "../db";
import { badRequest, notFound } from "../errors";
import { recordActivity } from "./activity";

export const examInput = z.object({ paper: z.string().max(20), task: z.number().int(), answers: z.array(z.string().max(200).nullable()).max(20) });

export interface ExamCheck {
  score: number;
  points: number;
  items: { correct: boolean; answer: string; note: string }[];
}

/** Marks one task. Only points above the learner's best earn XP, so a task cannot be repeated for profit. */
export async function checkTask(userId: string, { paper, task: n, answers }: z.infer<typeof examInput>): Promise<ExamCheck> {
  const task = findTask(paper, n);
  if (!task) throw notFound();
  if (task.items.length === 0 || answers.length !== task.items.length) throw badRequest("პასუხები არასრულია");
  const items = task.items.map((item, i) => ({ correct: answers[i] === item.answer, answer: item.answer, note: item.note }));
  const score = items.filter((i) => i.correct).length;
  await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "UserProfile" WHERE "userId" = ${userId} FOR UPDATE`;
    const best = await tx.examResult.aggregate({ where: { userId, paper, task: n }, _max: { score: true } });
    await tx.examResult.create({ data: { userId, paper, task: n, score } });
    await recordActivity(tx, userId, { xp: Math.max(0, score - (best._max.score ?? 0)), reason: "exam", refId: `${paper}/${n}` });
  });
  return { score, points: task.points, items };
}

/** The learner's best score for every task they have tried, by paper. */
export async function examScores(userId: string): Promise<Record<string, Record<number, number>>> {
  const rows = await db.examResult.groupBy({ by: ["paper", "task"], where: { userId }, _max: { score: true } });
  return Object.fromEntries(EXAM_PAPERS.map((p) => [p.id, Object.fromEntries(rows.filter((r) => r.paper === p.id).map((r) => [r.task, r._max.score ?? 0]))]));
}
