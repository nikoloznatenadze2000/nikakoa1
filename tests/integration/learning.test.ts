import { afterAll, describe, expect, it } from "vitest";
import { addDays, localDay } from "@/lib/dates";
import type { CurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { claimChallenge, listChallenges, recordActivity, weeklyLeaderboard } from "@/server/services/activity";
import { listCertificates } from "@/server/services/certificates";
import { glossesFor } from "@/server/services/gloss";
import { finishSession, getSessionResult, startSession, submitAnswer } from "@/server/services/learning";
import { getLearningPath } from "@/server/services/path";
import { suggestFor } from "@/server/services/recommend";
import { listTopics, searchWords, studyTopic } from "@/server/services/vocabulary";
import { weekReview } from "@/server/services/week-review";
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

describe("suggestions for a goal", () => {
  it("offers topics and texts of the goal, within reach and not finished", async () => {
    const user = await createLearner({ level: "A2" });
    const first = await suggestFor(user, "WORK");
    expect(first.map((s) => s.href).slice(0, 2)).toEqual(["/vocabulary?category=business", "/vocabulary?category=communication"]);
    const ids = first.slice(2).map((s) => s.href.replace("/reading/", ""));
    expect(ids.length).toBeGreaterThan(0);
    for (const text of await db.readingText.findMany({ where: { id: { in: ids } } })) {
      expect(["BUSINESS", "PROFESSIONAL"]).toContain(text.kind);
      expect(["A1", "A2"]).toContain(text.cefr);
    }
    await play(user, { kind: "READING", refId: ids[0]! });
    expect((await suggestFor(user, "WORK")).map((s) => s.href)).not.toContain(`/reading/${ids[0]}`);
  });
});

describe("the streak", () => {
  it("survives one missed day and stores which day was forgiven", async () => {
    const user = await createLearner();
    const today = localDay(user.profile.timezone);
    await db.userProfile.update({ where: { userId: user.id }, data: { streak: 6, longestStreak: 6, lastActiveDay: addDays(today, -2) } });
    const study = () => db.$transaction((tx) => recordActivity(tx, user.id, { xp: 5, reason: "test" }));
    await study();
    await study();
    const profile = await db.userProfile.findUniqueOrThrow({ where: { userId: user.id } });
    expect(profile).toMatchObject({ streak: 7, longestStreak: 7, lastActiveDay: today, streakSavedDay: addDays(today, -1) });
  });
});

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

  it("opens B1 on the free plan and keeps B2 for premium", async () => {
    const levels = (await getLearningPath(await createLearner({ level: "B2" })))!.levels;
    const b1 = levels.find((l) => l.cefr === "B1")!;
    expect(b1.needsPremium).toBe(false);
    expect(b1.units[0]!.lessons[0]!.state).toBe("open");
    expect(levels.find((l) => l.cefr === "B2")!.needsPremium).toBe(true);
  });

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

    // Exams of units and failed attempts earn no certificate; a better second try raises the score, not the date.
    const passedAt = (await db.testResult.findFirstOrThrow({ where: { userId: user.id, assessmentId: level.exam!.id } })).createdAt;
    const other = await createLearner();
    for (const [who, score, passed] of [[user, 20, false], [other, 20, false]] as const) {
      const s = await db.learningSession.create({ data: { userId: who.id, kind: "ASSESSMENT", mode: "TEST", titleKa: "x", exerciseIds: [], questionIds: [], completedAt: new Date() } });
      await db.testResult.create({ data: { userId: who.id, sessionId: s.id, assessmentId: level.exam!.id, score, correct: 1, total: 5, passed, bySkill: {} } });
    }
    expect(await listCertificates(user.id)).toEqual([{ level: "A1", score: 100, passedAt }]);
    expect(await listCertificates(other.id)).toEqual([]);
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

describe("the weekly review", () => {
  it("shows what was learned and what to repeat, week by week", async () => {
    const user = await createLearner();
    const tz = user.profile.timezone;
    expect(await weekReview(user, 3)).toMatchObject({ weeksBack: 0, hasOlder: false, xp: 0, lessons: [], words: [], mistakes: [], weakest: null });

    const lesson = (await firstUnit(user)).lessons[0]!;
    await play(user, { kind: "LESSON", refId: lesson.id });
    await play(user, { kind: "DAILY_QUIZ" }, (i) => i > 0);
    const now = await weekReview(user);
    expect(now.lessons.map((l) => l.id)).toEqual([lesson.id]);
    expect(now.words.length).toBeGreaterThan(0);
    expect(now.practice).toMatchObject([{ kind: "DAILY_QUIZ", count: 1 }]);
    expect(now.xp).toBeGreaterThan(0);
    expect(now.mistakes).toHaveLength(1);
    expect(now.mistakes[0]!.answer).not.toBe("");

    // Move all of it to the week before.
    const move = `- interval '7 days' WHERE "userId" = '${user.id}'`;
    for (const sql of [`"DailyGoal" SET day = day ${move}`, `"UserProgress" SET "completedAt" = "completedAt" ${move}`, `"LearningSession" SET "completedAt" = "completedAt" ${move}`, `"UserVocabulary" SET "createdAt" = "createdAt" ${move}`, `"UserMistake" SET "lastWrongAt" = "lastWrongAt" ${move}`, `"ExerciseAttempt" SET "createdAt" = "createdAt" ${move}`]) await db.$executeRawUnsafe(`UPDATE ${sql}`);
    expect(await weekReview(user)).toMatchObject({ xp: 0, before: { xp: now.xp }, hasOlder: true, lessons: [], practice: [], words: [], mistakes: [] });
    const last = await weekReview(user, 9);
    expect(last).toMatchObject({ weeksBack: 1, hasOlder: false, xp: now.xp, words: now.words, mistakes: now.mistakes });
    expect(localDay(tz) > last.to).toBe(true);
  });

  it("names the weakest skill only after enough answers", async () => {
    const user = await createLearner();
    const quiz = await play(user, { kind: "DAILY_QUIZ" });
    await db.exerciseAttempt.updateMany({ where: { sessionId: quiz.session.id }, data: { skill: "GRAMMAR", score: 40 } });
    expect((await weekReview(user)).weakest).toEqual({ skill: "GRAMMAR", score: 40 });
    const [first] = await db.exerciseAttempt.findMany({ where: { sessionId: quiz.session.id }, take: 1 });
    await db.exerciseAttempt.deleteMany({ where: { sessionId: quiz.session.id, id: { not: first!.id } } });
    expect((await weekReview(user)).weakest).toBeNull();
  });
});

describe("hearts and second tries", () => {
  const questions = (s: Awaited<ReturnType<typeof startSession>>) => s.exercises.flatMap((e) => e.questions.map((q) => ({ id: q.id, type: e.type })));
  const typed = ["MULTIPLE_CHOICE", "FILL_BLANK", "LISTEN_TYPE"];
  const reload = async (user: CurrentUser) => ({ ...user, profile: await db.userProfile.findUniqueOrThrow({ where: { userId: user.id } }) });

  /** Puts the words of a lesson in the deck, as finishing it would, so that mistakes on them cost hearts. */
  const meetWords = async (user: CurrentUser, lessonId: string) => {
    const links = await db.lessonVocabulary.findMany({ where: { lessonId } });
    await db.userVocabulary.createMany({ data: links.map((l) => ({ userId: user.id, vocabularyId: l.vocabularyId })) });
    return lessonId;
  };

  it("a mistake costs a heart, a second try costs nothing and changes no score", async () => {
    const user = await createLearner();
    const session = await startSession(user, { kind: "LESSON", refId: await meetWords(user, (await firstUnit(user)).lessons[0]!.id) });
    expect(session.hearts).toBe(5);
    const { id: questionId } = questions(session).find((q) => typed.includes(q.type))!;
    await expect(submitAnswer(user, session.id, { questionId, response: "x", retry: true })).rejects.toMatchObject({ status: 400 });
    expect(await submitAnswer(user, session.id, { questionId, response: "wrong" })).toMatchObject({ isCorrect: false, hearts: 4 });
    expect(await submitAnswer(user, session.id, { questionId, response: "wrong", retry: true })).toMatchObject({ isCorrect: false, points: 0 });
    expect(await submitAnswer(user, session.id, { questionId, response: await answerFor(questionId), retry: true })).toMatchObject({ isCorrect: true, points: 0 });
    expect((await reload(user)).profile.hearts).toBe(4);
    expect(await db.exerciseAttempt.findMany({ where: { sessionId: session.id } })).toMatchObject([{ isCorrect: false, points: 0 }]);
    expect(await db.userMistake.count({ where: { userId: user.id, resolvedAt: null } })).toBe(1);
  });

  it("a matching board costs one heart however many pairs are wrong", async () => {
    const user = await createLearner();
    const session = await startSession(user, { kind: "LESSON", refId: await meetWords(user, (await firstUnit(user)).lessons[0]!.id) });
    const board = session.exercises.find((e) => e.type === "MATCH_PICTURE")!;
    for (const q of board.questions) await submitAnswer(await reload(user), session.id, { questionId: q.id, response: "wrong" });
    expect((await reload(user)).profile.hearts).toBe(4);
  });

  it("a word met for the first time costs no heart, the next mistake on it does", async () => {
    let user = await createLearner();
    const lesson = { kind: "LESSON" as const, refId: (await firstUnit(user)).lessons[0]!.id };
    const session = await startSession(user, lesson);
    const board = session.exercises.find((e) => e.type === "MATCH_PICTURE")!;
    for (const q of board.questions) expect(await submitAnswer(user, session.id, { questionId: q.id, response: "wrong" })).toMatchObject({ isCorrect: false, spared: true, hearts: undefined });
    expect((await reload(user)).profile.hearts).toBe(5);

    // The board has already asked about this word.
    const pictured = await db.answer.findMany({ where: { isCorrect: true, questionId: { in: board.questions.map((q) => q.id) } } });
    const again = await db.answer.findFirstOrThrow({ where: { isCorrect: true, text: { in: pictured.map((a) => a.text) }, question: { exercise: { lessonId: lesson.refId, type: { in: ["FILL_BLANK", "LISTEN_TYPE"] } } } } });
    const costly = await submitAnswer(user, session.id, { questionId: again.questionId, response: "wrong" });
    expect(costly).toMatchObject({ hearts: 4 });
    expect(costly).not.toHaveProperty("spared");

    // Starting over does not make the words new again.
    user = await reload(user);
    const second = await startSession(user, lesson);
    expect(await submitAnswer(user, second.id, { questionId: board.questions[0]!.id, response: "wrong" })).toMatchObject({ hearts: 3 });
  });

  it("a board with new and known words costs one heart for the known ones", async () => {
    const user = await createLearner();
    const lessonId = (await firstUnit(user)).lessons[0]!.id;
    const session = await startSession(user, { kind: "LESSON", refId: lessonId });
    const board = session.exercises.find((e) => e.type === "MATCH_PICTURE")!;
    const [, second, third] = board.questions;
    for (const q of [second!, third!]) {
      const { text } = await db.answer.findFirstOrThrow({ where: { questionId: q.id, isCorrect: true } });
      const { vocabularyId } = await db.lessonVocabulary.findFirstOrThrow({ where: { lessonId, vocabulary: { word: text } } });
      await db.userVocabulary.create({ data: { userId: user.id, vocabularyId } });
    }
    const hearts = [];
    for (const q of board.questions.slice(0, 3)) hearts.push(((await submitAnswer(await reload(user), session.id, { questionId: q.id, response: "wrong" })) as { hearts?: number }).hearts);
    expect(hearts).toEqual([undefined, 4, undefined]);
  });

  it("the last heart ends the lesson, gives the daily lesson back, and practice returns a heart", async () => {
    let user = await createLearner();
    const lesson = { kind: "LESSON" as const, refId: await meetWords(user, (await firstUnit(user)).lessons[0]!.id) };
    await db.userProfile.update({ where: { userId: user.id }, data: { hearts: 1, heartsAt: new Date() } });
    user = await reload(user);
    const session = await startSession(user, lesson);
    const [one, two] = questions(session).filter((q) => typed.includes(q.type));
    expect(await submitAnswer(user, session.id, { questionId: one!.id, response: "wrong" })).toMatchObject({ hearts: 0 });
    user = await reload(user);
    await expect(submitAnswer(user, session.id, { questionId: two!.id, response: await answerFor(two!.id) })).rejects.toMatchObject({ code: "NO_HEARTS" });
    await expect(startSession(user, lesson)).rejects.toMatchObject({ code: "NO_HEARTS" });
    expect((await db.usageCounter.findFirstOrThrow({ where: { userId: user.id, key: "lesson" } })).count).toBe(0);

    await play(user, { kind: "MISTAKES" });
    user = await reload(user);
    expect(user.profile.hearts).toBe(1);
    expect((await startSession(user, lesson)).hearts).toBe(1);
  });

  it("premium learners have no hearts to lose, and tests never cost any", async () => {
    const premium = await createLearner({ tier: "PREMIUM" });
    const session = await startSession(premium, { kind: "LESSON", refId: (await firstUnit(premium)).lessons[0]!.id });
    expect(session.hearts).toBeNull();
    const { id: questionId } = questions(session).find((q) => typed.includes(q.type))!;
    expect(await submitAnswer(premium, session.id, { questionId, response: "wrong" })).toMatchObject({ hearts: undefined });

    const free = await createLearner();
    const topic = await db.grammarTopic.findFirstOrThrow({ where: { isPremium: false } });
    const { session: test } = await play(free, { kind: "GRAMMAR_TEST", refId: topic.id }, () => false);
    expect((await reload(free)).profile.hearts).toBe(5);
    await expect(submitAnswer(free, test.id, { questionId: questions(test)[0]!.id, response: "x", retry: true })).rejects.toThrow();
  });

  it("a film scene can be played like any other exercise", async () => {
    const user = await createLearner();
    const clip = await db.filmClip.findFirstOrThrow({ orderBy: { order: "asc" } });
    const { result } = await play(user, { kind: "FILM", refId: clip.id });
    expect(result.score).toBe(100);
    const glosses = await glossesFor(user, ["Good night, villages"]);
    expect(glosses["good night"]?.ka).toContain("ღამე");
    expect(glosses["villages"]?.word?.word).toBe("village");
  });
});

describe("vocabulary topics", () => {
  it("adds the next ten unseen words of a topic to the deck", async () => {
    const user = await createLearner();
    expect((await listTopics(user.id)).find((t) => t.slug === "basics")).toMatchObject({ met: 0 });
    expect(await studyTopic(user, { category: "basics" })).toEqual({ added: 10 });
    expect(await studyTopic(user, { category: "basics", level: "A2" })).toEqual({ added: 1 });
    const topic = (await listTopics(user.id)).find((t) => t.slug === "basics")!;
    expect(topic.met).toBe(11);

    const { words } = await searchWords(user, { category: "basics", page: 1 });
    expect(words.slice(0, 3).map((w) => w.word)).toEqual(["one", "two", "three"]);
    expect(words[0]).toMatchObject({ status: "NEW", audioUrl: expect.any(String) });
    expect(await studyTopic(user, { category: "no-such-topic" })).toEqual({ added: 0 });
  });
});
