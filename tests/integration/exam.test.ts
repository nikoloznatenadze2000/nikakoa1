import { afterAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { checkTask, examScores, examWeek, finishMock, mockResult, pastMocks, runningMock, startMock } from "@/server/services/exam";
import { addDays, localDay, weekStart } from "@/lib/dates";
import { findTask } from "../../content/exam";
import { createLearner, removeLearners } from "../support/learner";

afterAll(removeLearners);

describe("exam tasks", () => {
  it("are marked, keep the best score and pay only for progress", async () => {
    const { id } = await createLearner({ level: "B1" });
    const right: (string | null)[] = findTask("1", 6)!.items.map((i) => i.answer);
    const send = (answers: (string | null)[]) => checkTask(id, { paper: "1", task: 6, answers });
    const xp = async () => (await db.userProfile.findUniqueOrThrow({ where: { userId: id } })).xp;

    const first = await send([null, "nonsense", ...right.slice(2)]);
    expect(first).toMatchObject({ score: 4, points: 6 });
    expect(first.items.map((i) => i.correct)).toEqual([false, false, true, true, true, true]);
    expect(await xp()).toBe(4);
    await send(right);
    expect(await xp()).toBe(6);
    await send(right.map(() => null));
    expect(await xp()).toBe(6);
    expect(await examScores(id)).toEqual({ "1": { 6: 6 } });
  });

  it("refuse unknown tasks, the essay and incomplete lists", async () => {
    const { id } = await createLearner();
    await expect(checkTask(id, { paper: "9", task: 1, answers: [] })).rejects.toMatchObject({ status: 404 });
    await expect(checkTask(id, { paper: "1", task: 7, answers: [] })).rejects.toMatchObject({ status: 400 });
    await expect(checkTask(id, { paper: "1", task: 1, answers: ["x"] })).rejects.toMatchObject({ status: 400 });
  });
});

describe("a mock exam", () => {
  const right = (n: number) => findTask("1", n)!.items.map((i) => i.answer);

  it("runs once at a time, is marked at the end and counts towards the best scores", async () => {
    const { id: userId } = await createLearner({ level: "B1" });
    await checkTask(userId, { paper: "1", task: 6, answers: right(6) });
    const [a, b] = await Promise.all([startMock(userId, "1"), startMock(userId, "1")]);
    expect(a.id).toBe(b.id);
    await db.examMock.update({ where: { id: a.id }, data: { startedAt: new Date(Date.now() - 60 * 60_000) } });
    const running = await runningMock(userId, "1");
    expect(running!.msLeft / 60_000).toBeCloseTo(90, 0);

    const done = { id: a.id, answers: { "6": right(6), "4": right(4) }, essay: "I agree." };
    const other = await createLearner();
    await expect(finishMock(other.id, done)).rejects.toMatchObject({ status: 404 });
    expect(await finishMock(userId, done)).toEqual({ id: a.id });
    await expect(finishMock(userId, done)).rejects.toMatchObject({ status: 409 });

    expect(await runningMock(userId, "1")).toBeNull();
    const result = (await mockResult(userId, a.id))!;
    expect(result).toMatchObject({ score: 18, minutes: 60, essay: "I agree." });
    expect(result.tasks.map((t) => t.check.score)).toEqual([0, 0, 0, 12, 0, 6]);
    expect(await mockResult(other.id, a.id)).toBeNull();
    expect(await pastMocks(userId)).toMatchObject([{ id: a.id, score: 18 }]);
    expect((await examScores(userId))["1"]).toMatchObject({ 4: 12, 6: 6 });
    expect((await db.userProfile.findUniqueOrThrow({ where: { userId } })).xp).toBe(18);
  });

  it("without any answer leaves no trace", async () => {
    const { id: userId } = await createLearner();
    const { id } = await startMock(userId, "1");
    expect(await finishMock(userId, { id, answers: { "1": [null, null] }, essay: " " })).toEqual({ id: null });
    expect(await db.examMock.count({ where: { userId } })).toBe(0);
    await expect(startMock(userId, "9")).rejects.toMatchObject({ status: 404 });
  });
});

it("the calendar ticks only what was done this week", async () => {
  const { id } = await createLearner();
  const zone = "Asia/Tbilisi";
  const monday = weekStart(localDay(zone));
  await checkTask(id, { paper: "1", task: 6, answers: findTask("1", 6)!.items.map((i) => i.answer) });
  await db.examResult.create({ data: { userId: id, paper: "1", task: 1, score: 3, createdAt: addDays(monday, -1) } });
  expect(await examWeek(id, zone, monday)).toEqual({ tasks: new Set([6]), mock: false, days: 1 });
});
