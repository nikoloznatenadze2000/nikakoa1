import { describe, expect, it } from "vitest";
import { examPlan } from "@/lib/exam-plan";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("the plan until the exam", () => {
  it("covers every week, ends with the exam and gives each skill a turn", () => {
    const plan = examPlan(day("2026-12-24"), day("2027-07-06"));
    expect(plan[0]!.start).toEqual(day("2026-12-21"));
    expect(plan.at(-1)).toMatchObject({ start: day("2027-07-05"), left: 0, task: null, mock: false });
    expect(plan.at(-2)).toMatchObject({ left: 1, mock: true });
    expect(plan).toHaveLength(29);
    expect(new Set(plan.slice(0, 6).map((w) => w.task)).size).toBe(6);
    expect(plan.filter((w) => w.mock).map((w) => w.left)).toEqual([25, 21, 17, 13, 9, 5, 1]);
  });

  it("does not change as the weeks go by", () => {
    const before = examPlan(day("2027-03-01"), day("2027-07-06"));
    expect(examPlan(day("2027-03-10"), day("2027-07-06"))).toEqual(before.slice(1));
  });

  it("is a single week when the exam is this week", () => {
    expect(examPlan(day("2027-07-06"), day("2027-07-06")).map((w) => w.left)).toEqual([0]);
  });
});
