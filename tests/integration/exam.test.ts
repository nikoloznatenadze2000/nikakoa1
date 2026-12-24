import { afterAll, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { checkTask, examScores } from "@/server/services/exam";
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
