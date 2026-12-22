import { afterAll, describe, expect, it } from "vitest";
import type { CurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { claimChallenge, listChallenges, weeklyLeaderboard } from "@/server/services/activity";
import { finishSession, getSessionResult, startSession, submitAnswer } from "@/server/services/learning";
import { getLearningPath } from "@/server/services/path";
import { answerFor, createLearner, removeLearners } from "../support/learner";

afterAll(removeLearners);

type Start = Parameters<typeof startSession>[1];

async function play(user: CurrentUser, start: Start, correct: (index: number) => boolean = () => true) {
  const session = await startSession(user, start);
  const ids = session.exercises.flatMap((e) => e.questions.map((q) => q.id));
  for (const [i, questionId] of ids.entries()) await submitAnswer(user, session.id, { questionId, response: await answerFor(questionId, correct(i)), skipped: false });
  return { session, result: await finishSession(user, session.id) };
}

const firstUnit = async (user: CurrentUser) => (await getLearningPath(user))!.levels[0]!.units[0]!;

describe("a lesson from start to finish", () => {
  it("hides the answers, grades on the server and opens the next lesson", async () => {
    const user = await createLearner();
    const unit = await firstUnit(user);
    expect(unit.lessons.map((l) => l.state)).toEqual(["open", "locked", "locked", "locked", "locked"]);

    const session = await startSession(user, { kind: "LESSON", refId: unit.lessons[0]!.id });
    const sent = JSON.stringify(session);
    expect(sent).not.toMatch(/isCorrect|explanationKa|transcript/);
    // Dictation must not reveal the word anywhere in the payload.
    for (const e of session.exercises.filter((x) => x.type === "LISTEN_TYPE")) {
      const right = await answerFor(e.questions[0]!.id);
      expect(JSON.stringify(e)).not.toContain(`"${right}"`);
    }

    const [first] = session.exercises.flatMap((e) => e.questions);
    const wrong = await submitAnswer(user, session.id, { questionId: first!.id, response: "nonsense", skipped: false });
    expect(wrong).toMatchObject({ isCorrect: false, points: 0 });
    expect((wrong as { correctAnswer: string }).correctAnswer).not.toBe("");
    expect((wrong as { feedbackKa: string }).feedbackKa).toMatch(/[ა-ჰ]/);
    await expect(finishSession(user, session.id)).rejects.toMatchObject({ status: 400 });
    await expect(submitAnswer(user, session.id, { questionId: first!.id, response: "again", skipped: false })).rejects.toMatchObject({ status: 409 });

    for (const q of session.exercises.flatMap((e) => e.questions).slice(1)) await submitAnswer(user, session.id, { questionId: q.id, response: await answerFor(q.id), skipped: false });
    const result = await finishSession(user, session.id);
    expect(result.score).toBeGreaterThan(90);
    expect(result.xp).toBeGreaterThan(0);
    expect(result.achievements.map((a) => a.code)).toContain("first-lesson");

    const after = await firstUnit(user);
    expect(after.lessons.map((l) => l.state).slice(0, 3)).toEqual(["completed", "open", "locked"]);
    expect(await db.userVocabulary.count({ where: { userId: user.id } })).toBe(8);
    expect(await db.userMistake.count({ where: { userId: user.id, resolvedAt: null } })).toBe(1);
    const profile = await db.userProfile.findUniqueOrThrow({ where: { userId: user.id } });
    expect(profile.streak).toBe(1);
    expect(profile.xp).toBeGreaterThanOrEqual(result.xp);

    const review = await getSessionResult(user, session.id);
    expect(review!.items.filter((i) => !i.isCorrect)).toHaveLength(1);

    // The mistake can be practised again and is then cleared.
    const { session: retry } = await play(user, { kind: "MISTAKES" });
    expect(retry.exercises.flatMap((e) => e.questions)).toHaveLength(1);
    expect(await db.userMistake.count({ where: { userId: user.id, resolvedAt: null } })).toBe(0);
  });

  it("does not finish a lesson below the pass mark", async () => {
    const user = await createLearner();
    const { result } = await play(user, { kind: "LESSON", refId: (await firstUnit(user)).lessons[0]!.id }, (i) => i % 3 === 0);
    expect(result.score).toBeLessThan(60);
    expect((await firstUnit(user)).lessons[0]!.state).toBe("open");
  });

  it("refuses locked lessons, other people's sessions and foreign questions", async () => {
    const [user, stranger] = [await createLearner(), await createLearner()];
    const unit = await firstUnit(user);
    await expect(startSession(user, { kind: "LESSON", refId: unit.lessons[1]!.id })).rejects.toMatchObject({ status: 403 });
    const session = await startSession(user, { kind: "LESSON", refId: unit.lessons[0]!.id });
    const questionId = session.exercises[0]!.questions[0]!.id;
    await expect(submitAnswer(stranger, session.id, { questionId, response: "x", skipped: false })).rejects.toMatchObject({ status: 404 });
    const other = await db.question.findFirstOrThrow({ where: { exercise: { lessonId: unit.lessons[1]!.id } } });
    await expect(submitAnswer(user, session.id, { questionId: other.id, response: "x", skipped: false })).rejects.toMatchObject({ status: 400 });
    expect(await getSessionResult(stranger, session.id)).toBeNull();
  });

  it("counts a double click once", async () => {
    const user = await createLearner();
    const session = await startSession(user, { kind: "LESSON", refId: (await firstUnit(user)).lessons[0]!.id });
    const questionId = session.exercises[0]!.questions[0]!.id;
    const response = await answerFor(questionId);
    const both = await Promise.allSettled([1, 2].map(() => submitAnswer(user, session.id, { questionId, response, skipped: false })));
    expect(both.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await db.exerciseAttempt.count({ where: { sessionId: session.id } })).toBe(1);
  });

  it("finishing twice at once pays out once", async () => {
    const user = await createLearner();
    const session = await startSession(user, { kind: "LESSON", refId: (await firstUnit(user)).lessons[0]!.id });
    for (const q of session.exercises.flatMap((e) => e.questions)) await submitAnswer(user, session.id, { questionId: q.id, response: await answerFor(q.id), skipped: false });
    await Promise.allSettled([finishSession(user, session.id), finishSession(user, session.id)]);
    expect(await db.xpEvent.count({ where: { userId: user.id, reason: "lesson" } })).toBe(1);
  });

  it("applies the free plan's daily lesson limit", async () => {
    const user = await createLearner();
    const refId = (await firstUnit(user)).lessons[0]!.id;
    for (let i = 0; i < 5; i++) await startSession(user, { kind: "LESSON", refId });
    await expect(startSession(user, { kind: "LESSON", refId })).rejects.toMatchObject({ status: 402 });
    await expect(startSession({ ...user, tier: "PREMIUM" }, { kind: "LESSON", refId })).resolves.toBeTruthy();
  });
});

describe("tests and exams", () => {
  async function completeLessons(user: CurrentUser, lessonIds: string[]) {
    await db.userProgress.createMany({ data: lessonIds.map((lessonId) => ({ userId: user.id, lessonId, status: "COMPLETED" as const, bestScore: 90, completions: 1, completedAt: new Date() })) });
  }

  it("a unit exam opens after its lessons, keeps results secret until the end and unlocks the next unit", async () => {
    const user = await createLearner();
    const unit = await firstUnit(user);
    await expect(startSession(user, { kind: "ASSESSMENT", refId: unit.exam!.id })).rejects.toMatchObject({ status: 403 });
    await completeLessons(user, unit.lessons.map((l) => l.id));

    const failed = await play(user, { kind: "ASSESSMENT", refId: unit.exam!.id }, () => false);
    expect(failed.result.score).toBe(0);
    expect((await getLearningPath(user))!.levels[0]!.units[1]!.lessons[0]!.state).toBe("locked");

    const session = await startSession(user, { kind: "ASSESSMENT", refId: unit.exam!.id });
    const questionId = session.exercises[0]!.questions[0]!.id;
    expect(await submitAnswer(user, session.id, { questionId, response: await answerFor(questionId), skipped: false })).toEqual({ questionId, recorded: true });

    const passed = await play(user, { kind: "ASSESSMENT", refId: unit.exam!.id });
    expect(passed.result.score).toBe(100);
    expect((await getLearningPath(user))!.levels[0]!.units[1]!.lessons[0]!.state).toBe("open");
    const saved = await db.testResult.findUniqueOrThrow({ where: { sessionId: passed.session.id } });
    expect(saved).toMatchObject({ passed: true, score: 100 });
    expect(Object.keys(saved.bySkill as object)).toEqual(expect.arrayContaining(["VOCABULARY", "GRAMMAR", "LISTENING"]));
  });

  it("passing the A1 exam moves the learner to A2", async () => {
    const user = await createLearner();
    const level = (await getLearningPath(user))!.levels[0]!;
    await completeLessons(user, level.units.flatMap((u) => u.lessons.map((l) => l.id)));
    for (const u of level.units) {
      const s = await db.learningSession.create({ data: { userId: user.id, kind: "ASSESSMENT", mode: "TEST", titleKa: "x", exerciseIds: [], questionIds: [], completedAt: new Date() } });
      await db.testResult.create({ data: { userId: user.id, sessionId: s.id, assessmentId: u.exam!.id, score: 80, correct: 8, total: 10, passed: true, bySkill: {} } });
    }
    const { result } = await play(user, { kind: "ASSESSMENT", refId: level.exam!.id });
    expect(result.score).toBe(100);
    expect((await db.userProfile.findUniqueOrThrow({ where: { userId: user.id } })).currentLevel).toBe("A2");
  });

  it("starts every published test, topic, recording and text without leaking answers", async () => {
    const user = await createLearner({ tier: "PREMIUM", level: "C2" });
    const [tests, topics, recordings, texts] = await Promise.all([
      db.assessment.findMany({ where: { unitId: null, levelId: null } }), db.grammarTopic.findMany(), db.listeningItem.findMany(), db.readingText.findMany(),
    ]);
    const starts: Start[] = [
      ...tests.map((t) => ({ kind: "ASSESSMENT" as const, refId: t.id })),
      ...topics.flatMap((t) => [{ kind: "GRAMMAR_PRACTICE" as const, refId: t.id }, { kind: "GRAMMAR_TEST" as const, refId: t.id }]),
      ...recordings.map((t) => ({ kind: "LISTENING" as const, refId: t.id })),
      ...texts.map((t) => ({ kind: "READING" as const, refId: t.id })),
    ];
    for (const start of starts) {
      const session = await startSession(user, start);
      expect(session.exercises.length, JSON.stringify(start)).toBeGreaterThan(0);
      expect(JSON.stringify(session)).not.toContain("isCorrect");
      if (start.kind === "LISTENING") expect(session.exercises[0]!.audioUrl).toMatch(/^\/api\/audio\//);
    }
  });

  it("keeps premium material behind the plan", async () => {
    const user = await createLearner({ level: "B1" });
    const topic = await db.grammarTopic.findFirstOrThrow({ where: { isPremium: true } });
    const recording = await db.listeningItem.findFirstOrThrow({ where: { isPremium: true } });
    await expect(startSession(user, { kind: "GRAMMAR_PRACTICE", refId: topic.id })).rejects.toMatchObject({ status: 402 });
    await expect(startSession(user, { kind: "LISTENING", refId: recording.id })).rejects.toMatchObject({ status: 402 });
  });

  it("builds a daily quiz", async () => {
    const user = await createLearner({ level: "A2" });
    const { session } = await play(user, { kind: "DAILY_QUIZ" });
    const count = session.exercises.flatMap((e) => e.questions).length;
    expect(count).toBeGreaterThanOrEqual(8);
    expect(count).toBeLessThanOrEqual(12);
  });
});

describe("motivation", () => {
  it("pays a challenge once, only when it is done, and lists the learner", async () => {
    const user = await createLearner({ level: "A2" });
    const tz = user.profile.timezone;
    const challenge = (await listChallenges(user.id, tz)).find((c) => c.code === "week-listening")!;
    await expect(claimChallenge(user.id, tz, challenge.id)).rejects.toMatchObject({ status: 409 });
    for (const item of await db.listeningItem.findMany({ where: { isPremium: false }, take: 3 })) await play(user, { kind: "LISTENING", refId: item.id });
    const both = await Promise.allSettled([claimChallenge(user.id, tz, challenge.id), claimChallenge(user.id, tz, challenge.id)]);
    expect(both.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect((await weeklyLeaderboard(user.id, tz)).some((row) => row.isMe)).toBe(true);
  });
});
