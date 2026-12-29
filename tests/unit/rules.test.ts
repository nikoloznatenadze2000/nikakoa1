import { describe, expect, it } from "vitest";
import { addMonths, localDay, nextStreak, streakAtRisk, visibleStreak, weekStart, type StreakState } from "@/lib/dates";
import { effectiveTier } from "@/lib/plans";
import { review } from "@/lib/srs";
import { computeUnlocks, type LevelState } from "@/lib/unlock";
import { exerciseProblem } from "@/lib/admin/exercise-rules";
import { detectAudio } from "@/server/services/admin/audio";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("dates and streaks", () => {
  it("uses the learner's own calendar day", () => {
    const lateEvening = new Date("2026-03-01T21:30:00Z");
    expect(localDay("Asia/Tbilisi", lateEvening)).toEqual(day("2026-03-02"));
    expect(localDay("America/New_York", lateEvening)).toEqual(day("2026-03-01"));
  });
  it("starts the week on Monday", () => {
    expect(weekStart(day("2026-03-01"))).toEqual(day("2026-02-23"));
    expect(weekStart(day("2026-03-02"))).toEqual(day("2026-03-02"));
  });
  const state = (streak: number, last: string | null, saved: string | null = null): StreakState => ({ streak, lastActiveDay: last ? day(last) : null, streakSavedDay: saved ? day(saved) : null });
  const today = day("2026-03-12");
  it("grows on the next day and holds on the same day", () => {
    expect(nextStreak(state(4, "2026-03-11"), today)).toEqual({ streak: 5, streakSavedDay: null });
    expect(nextStreak(state(4, "2026-03-12"), today)).toEqual({ streak: 4, streakSavedDay: null });
    expect(nextStreak(state(0, null), today)).toEqual({ streak: 1, streakSavedDay: null });
  });
  it("forgives one missed day and remembers which", () => {
    expect(nextStreak(state(4, "2026-03-10"), today)).toEqual({ streak: 5, streakSavedDay: day("2026-03-11") });
    expect(nextStreak(state(4, "2026-03-10", "2026-03-04"), today)).toEqual({ streak: 5, streakSavedDay: day("2026-03-11") });
  });
  it("restarts after two missed days or a second one within a week", () => {
    expect(nextStreak(state(4, "2026-03-09"), today).streak).toBe(1);
    expect(nextStreak(state(4, "2026-03-10", "2026-03-05"), today)).toEqual({ streak: 1, streakSavedDay: day("2026-03-05") });
  });
  it("hides a streak that has already been lost, but not one that can still be saved", () => {
    expect(visibleStreak(state(9, "2026-03-11"), today)).toBe(9);
    expect(streakAtRisk(state(9, "2026-03-11"), today)).toBe(false);
    expect(visibleStreak(state(9, "2026-03-10"), today)).toBe(9);
    expect(streakAtRisk(state(9, "2026-03-10"), today)).toBe(true);
    expect(visibleStreak(state(9, "2026-03-10", "2026-03-05"), today)).toBe(0);
    expect(visibleStreak(state(9, "2026-03-09"), today)).toBe(0);
  });
});

describe("plans", () => {
  const now = day("2026-03-02");
  const sub = (status: string, currentPeriodEnd: Date | null) => ({ tier: "PREMIUM" as const, status, currentPeriodEnd });
  it.each([
    [sub("ACTIVE", null), "PREMIUM"],
    [sub("ACTIVE", day("2026-03-01")), "FREE"],
    [sub("CANCELED", day("2026-04-01")), "PREMIUM"],
    [sub("CANCELED", null), "FREE"],
    [sub("EXPIRED", day("2026-04-01")), "FREE"],
    [null, "FREE"],
  ])("case %#", (value, tier) => expect(effectiveTier(value, now)).toBe(tier));
});

describe("spaced repetition", () => {
  const fresh = { ease: 2.5, intervalDays: 0, repetitions: 0, lapses: 0 };
  it("spaces good answers further apart and brings a forgotten word back", () => {
    const now = day("2026-03-02");
    const first = review(fresh, "good", now);
    const second = review(first, "good", now);
    const third = review(second, "good", now);
    expect(first.intervalDays).toBeLessThan(second.intervalDays);
    expect(second.intervalDays).toBeLessThan(third.intervalDays);
    const forgotten = review(third, "again", now);
    expect(forgotten.repetitions).toBe(0);
    expect(forgotten.lapses).toBe(1);
    expect(forgotten.dueAt.getTime() - now.getTime()).toBeLessThan(86_400_000);
  });
  it("never drops ease below the floor", () => {
    let state = { ...fresh };
    for (let i = 0; i < 20; i++) state = review(state, "again");
    expect(state.ease).toBeGreaterThanOrEqual(1.3);
  });
});

describe("unlocking", () => {
  const unit = (id: string, done: boolean[], examPassed = false) => ({ id, lessons: done.map((completed, i) => ({ id: `${id}${i}`, completed })), hasExam: true, examPassed });
  const levels = (a1: LevelState["units"], examPassed = false): LevelState[] => [{ cefr: "A1", units: a1, examPassed }, { cefr: "A2", units: [unit("x", [false])], examPassed: false }];
  it("opens one lesson at a time and keeps the next unit shut until the exam is passed", () => {
    const start = computeUnlocks(levels([unit("a", [true, false, false]), unit("b", [false])]), "A1", ["A1", "A2"]);
    expect([...start.lessons]).toEqual(["a0", "a1"]);
    expect(start.unitExams.size).toBe(0);
    const beforeExam = computeUnlocks(levels([unit("a", [true]), unit("b", [false])]), "A1", ["A1", "A2"]);
    expect([...beforeExam.unitExams]).toEqual(["a"]);
    expect(beforeExam.units.has("b")).toBe(false);
    const afterExam = computeUnlocks(levels([unit("a", [true], true), unit("b", [false])]), "A1", ["A1", "A2"]);
    expect(afterExam.units.has("b")).toBe(true);
  });
  it("opens the next level after the level exam, within the plan", () => {
    const passed = levels([unit("a", [true], true)], true);
    expect(computeUnlocks(passed, "A1", ["A1", "A2"]).units.has("x")).toBe(true);
    expect(computeUnlocks(passed, "A1", ["A1"]).units.has("x")).toBe(false);
    expect(computeUnlocks(levels([unit("a", [false])]), "A1", ["A1", "A2"]).units.has("x")).toBe(false);
  });
});

describe("exercise rules for editors", () => {
  const q = (answers: [string, boolean][], prompt = "Question", emoji: string | null = null) => ({ prompt, emoji, imageUrl: null, minWords: null, answers: answers.map(([text, isCorrect]) => ({ text, isCorrect })) });
  const draft = (type: Parameters<typeof exerciseProblem>[0]["type"], questions: ReturnType<typeof q>[], extra = {}) => exerciseProblem({ type, passage: null, hasAudio: false, questions, ...extra });
  it("accepts complete exercises", () => {
    expect(draft("MULTIPLE_CHOICE", [q([["a", true], ["b", false]])])).toBeNull();
    expect(draft("FILL_BLANK", [q([["is", true]], "He ___ here.")])).toBeNull();
    expect(draft("LISTEN_TYPE", [q([["hello", true]], "")], { hasAudio: true })).toBeNull();
  });
  it("explains what is missing", () => {
    expect(draft("MULTIPLE_CHOICE", [q([["a", true]])])).toContain("არასწორი ვარიანტი");
    expect(draft("MULTIPLE_CHOICE", [q([["a", true], ["b", true], ["c", false]])])).toContain("მხოლოდ ერთი");
    expect(draft("FILL_BLANK", [q([["is", true]], "He is here.")])).toContain("___");
    expect(draft("LISTEN_SELECT", [q([["a", true], ["b", false]])])).toContain("აუდიო");
    expect(draft("MATCH_PICTURE", [q([["cat", true]], "", "🐈")])).toContain("მინიმუმ 2");
    expect(draft("READ_ANSWER", [q([["a", true], ["b", false]])])).toContain("ტექსტი");
  });
});

describe("audio uploads", () => {
  const bytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));
  it("recognises audio by its contents, not its name", () => {
    expect(detectAudio(bytes("ID3\x04"))?.extension).toBe("mp3");
    expect(detectAudio(Uint8Array.from([0xff, 0xfb, 0x90, 0]))?.extension).toBe("mp3");
    expect(detectAudio(bytes("RIFF\0\0\0\0WAVE"))?.extension).toBe("wav");
    expect(detectAudio(bytes("<html><script>"))).toBeNull();
    expect(detectAudio(bytes("RIFF\0\0\0\0WEBP"))).toBeNull();
  });
});

describe("paid months", () => {
  it.each([
    ["2026-01-31T10:00:00Z", 1, "2026-02-28T10:00:00Z"],
    ["2026-12-15T10:00:00Z", 1, "2027-01-15T10:00:00Z"],
    ["2028-01-30T23:30:00Z", 1, "2028-02-29T23:30:00Z"],
  ])("%s plus %i month(s) is %s", (from, months, to) => {
    expect(addMonths(new Date(from), months)).toEqual(new Date(to));
  });
});
