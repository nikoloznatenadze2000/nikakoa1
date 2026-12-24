import "server-only";
import { z } from "zod";
import { addDays, localDay } from "@/lib/dates";
import { EXAM_MINUTES, EXAM_PAPERS, examClip, findTask, optionsOf, type ExamTask } from "../../../content/exam";
import { db, type Tx } from "../db";
import { badRequest, conflict, notFound } from "../errors";
import { recordActivity } from "./activity";
import { recordingUrls } from "./recordings";

const answerList = z.array(z.string().max(200).nullable()).max(20);
export const examInput = z.object({ paper: z.string().max(20), task: z.number().int(), answers: answerList });
export const mockStartInput = z.object({ paper: z.string().max(20) });
export const mockFinishInput = z.object({ id: z.string().max(40), answers: z.record(z.string().regex(/^[1-7]$/), answerList), essay: z.string().max(4000) });

export interface ExamCheck {
  score: number;
  points: number;
  items: { correct: boolean; answer: string; note: string }[];
}

/** A task as the learner may see it: no answers, no explanations, no script. */
export interface TaskView {
  n: number;
  titleKa: string;
  aboutKa: string;
  points: number;
  audio?: string;
  listening: boolean;
  text?: string[];
  lettered?: boolean;
  bank?: string[];
  items: { prompt?: string; options: string[] }[];
}

export async function viewTask(task: ExamTask): Promise<TaskView> {
  const recording = examClip(task);
  const { audio } = recording ? await recordingUrls({ audio: recording }) : {};
  const { n, titleKa, aboutKa, points, text, lettered, bank } = task;
  return { n, titleKa, aboutKa, points, text, lettered, bank, audio, listening: task.script !== undefined, items: task.items.map((item) => ({ prompt: item.prompt, options: optionsOf(task, item) })) };
}

function mark(task: ExamTask, answers: (string | null)[]): ExamCheck {
  const items = task.items.map((item, i) => ({ correct: answers[i] === item.answer, answer: item.answer, note: item.note }));
  return { score: items.filter((i) => i.correct).length, points: task.points, items };
}

/** Stores the scores of tasks and returns the points above the learner's best, which are the only ones that earn XP. */
async function saveScores(tx: Tx, userId: string, paper: string, scores: { task: number; score: number }[]): Promise<number> {
  await tx.$queryRaw`SELECT 1 FROM "UserProfile" WHERE "userId" = ${userId} FOR UPDATE`;
  const best = await tx.examResult.groupBy({ by: ["task"], where: { userId, paper }, _max: { score: true } });
  await tx.examResult.createMany({ data: scores.map((s) => ({ userId, paper, ...s })) });
  return scores.reduce((sum, s) => sum + Math.max(0, s.score - (best.find((b) => b.task === s.task)?._max.score ?? 0)), 0);
}

export async function checkTask(userId: string, { paper, task: n, answers }: z.infer<typeof examInput>): Promise<ExamCheck> {
  const task = findTask(paper, n);
  if (!task) throw notFound();
  if (task.items.length === 0 || answers.length !== task.items.length) throw badRequest("პასუხები არასრულია");
  const checked = mark(task, answers);
  await db.$transaction(async (tx) => {
    const xp = await saveScores(tx, userId, paper, [{ task: n, score: checked.score }]);
    await recordActivity(tx, userId, { xp, reason: "exam", refId: `${paper}/${n}` });
  });
  return checked;
}

const EXAM_MS = EXAM_MINUTES * 60_000;

/** The unfinished mock exam and the time left in it, which may have run out. */
export async function runningMock(userId: string, paper: string) {
  const mock = await db.examMock.findFirst({ where: { userId, paper, finishedAt: null }, orderBy: { startedAt: "desc" } });
  return mock && { id: mock.id, msLeft: Math.max(0, mock.startedAt.getTime() + EXAM_MS - Date.now()) };
}

export async function startMock(userId: string, paper: string): Promise<{ id: string }> {
  if (!EXAM_PAPERS.some((p) => p.id === paper)) throw notFound();
  return db.$transaction(async (tx) => {
    // Two taps on the start button must not begin two exams.
    await tx.$queryRaw`SELECT 1 FROM "UserProfile" WHERE "userId" = ${userId} FOR UPDATE`;
    const running = await tx.examMock.findFirst({ where: { userId, paper, finishedAt: null }, select: { id: true } });
    return running ?? tx.examMock.create({ data: { userId, paper }, select: { id: true } });
  });
}

/** Ends a mock exam. One without a single answer is removed instead, so the history keeps only real attempts. */
export async function finishMock(userId: string, { id, answers, essay }: z.infer<typeof mockFinishInput>): Promise<{ id: string | null }> {
  const mock = await db.examMock.findFirst({ where: { id, userId } });
  if (!mock) throw notFound();
  if (mock.finishedAt) throw conflict("ეს გამოცდა უკვე დასრულებულია");
  if (!essay.trim() && !Object.values(answers).some((list) => list.some((a) => a !== null))) {
    await db.examMock.deleteMany({ where: { id, finishedAt: null } });
    return { id: null };
  }
  const tasks = EXAM_PAPERS.find((p) => p.id === mock.paper)?.tasks.filter((t) => !t.essay) ?? [];
  const scores = tasks.map((t) => ({ task: t.n, score: mark(t, answers[t.n] ?? []).score }));
  const finishedAt = new Date();
  await db.$transaction(async (tx) => {
    const { count } = await tx.examMock.updateMany({ where: { id, finishedAt: null }, data: { finishedAt, answers, essay, score: scores.reduce((sum, s) => sum + s.score, 0) } });
    if (count === 0) throw conflict("ეს გამოცდა უკვე დასრულებულია");
    const xp = await saveScores(tx, userId, mock.paper, scores);
    const seconds = Math.round(Math.min(EXAM_MS, finishedAt.getTime() - mock.startedAt.getTime()) / 1000);
    await recordActivity(tx, userId, { xp, seconds, reason: "exam", refId: id });
  });
  return { id };
}

export const pastMocks = (userId: string) =>
  db.examMock.findMany({ where: { userId, finishedAt: { not: null } }, orderBy: { finishedAt: "desc" }, take: 5, select: { id: true, paper: true, score: true, finishedAt: true } });

export async function mockResult(userId: string, id: string) {
  const mock = await db.examMock.findFirst({ where: { id, userId, finishedAt: { not: null } } });
  const paper = EXAM_PAPERS.find((p) => p.id === mock?.paper);
  if (!mock || !paper) return null;
  const given = (mock.answers ?? {}) as Record<string, (string | null)[]>;
  const tasks = await Promise.all(
    paper.tasks.filter((t) => !t.essay).map(async (t) => {
      const answers = t.items.map((_, i) => given[t.n]?.[i] ?? null);
      return { view: await viewTask(t), answers, check: mark(t, answers) };
    }),
  );
  const minutes = Math.min(EXAM_MINUTES, Math.max(1, Math.round((mock.finishedAt!.getTime() - mock.startedAt.getTime()) / 60_000)));
  return { paper, score: mock.score ?? 0, minutes, essay: mock.essay, tasks };
}

/** The learner's best score for every task they have tried, by paper. */
export async function examScores(userId: string): Promise<Record<string, Record<number, number>>> {
  const rows = await db.examResult.groupBy({ by: ["paper", "task"], where: { userId }, _max: { score: true } });
  return Object.fromEntries(EXAM_PAPERS.map((p) => [p.id, Object.fromEntries(rows.filter((r) => r.paper === p.id).map((r) => [r.task, r._max.score ?? 0]))]));
}

/** What the learner has done since the given local day: exam tasks, mock exams and days with any practice. */
export async function examWeek(userId: string, timezone: string, from: Date) {
  const since = addDays(from, -1);
  const [results, mocks, days] = await Promise.all([
    db.examResult.findMany({ where: { userId, createdAt: { gte: since } }, select: { task: true, createdAt: true } }),
    db.examMock.findMany({ where: { userId, finishedAt: { gte: since } }, select: { finishedAt: true } }),
    db.dailyGoal.count({ where: { userId, day: { gte: from }, OR: [{ xp: { gt: 0 } }, { seconds: { gt: 0 } }] } }),
  ]);
  // The day before is read too, because the learner's Monday starts before or after midnight UTC.
  const thisWeek = (at: Date) => localDay(timezone, at) >= from;
  return { tasks: new Set(results.filter((r) => thisWeek(r.createdAt)).map((r) => r.task)), mock: mocks.some((m) => thisWeek(m.finishedAt!)), days };
}
