import { describe, expect, it } from "vitest";
import { EXAM_PAPERS, EXAM_POINTS, examClip, optionsOf } from "../../content/exam";
import { ESSAY_PLAN, ESSAYS } from "../../content/essays";
import recordings from "../../storage/audio/seed/index.json";
import { countWords } from "@/lib/grading";

describe.each(EXAM_PAPERS)("exam paper $id", ({ tasks }) => {
  it("has the seven tasks and points of the national exam", () => {
    expect(tasks.map((t) => t.points)).toEqual([8, 8, 8, 12, 12, 6, 16]);
    expect(tasks.map((t) => t.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(tasks.reduce((sum, t) => sum + t.points, 0)).toBe(EXAM_POINTS);
  });

  it.each(tasks.filter((t) => !t.essay))("task $n can be answered", (task) => {
    expect(task.items).toHaveLength(task.points);
    for (const item of task.items) {
      const options = optionsOf(task, item);
      expect(new Set(options).size).toBe(options.length);
      expect(options).toContain(item.answer);
      if (item.options) expect(options).toHaveLength(4);
      expect(item.note).toMatch(/[ა-ჰ]/);
    }
    if (task.items.every((i) => !i.prompt)) {
      const gaps = [...task.text!.join(" ").matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
      expect(gaps).toEqual(task.items.map((_, i) => i + 1));
      // As in the exam, two of the listed answers are left over.
      if (task.bank) expect(task.bank.length - new Set(task.items.map((i) => i.answer)).size).toBe(2);
    }
    if (task.lettered) expect(task.bank).toHaveLength(task.text!.length);
  });

  it("has a recording and an essay", () => {
    expect(examClip(tasks[0]!)!.key in recordings).toBe(true);
    expect(tasks[6]!.essay).toBeDefined();
  });
});

it.each(ESSAYS)("the sample essay $slug follows its own rules", ({ sample, min, max }) => {
  expect(countWords(sample)).toBeGreaterThanOrEqual(min);
  expect(countWords(sample)).toBeLessThanOrEqual(max);
  expect(sample.split("\n\n")).toHaveLength(ESSAY_PLAN.length);
});
