import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import type { SessionKind, SessionMode, Skill } from "@/generated/prisma/enums";
import { gradeAnswer, isChoice, isMatching, isOpenEnded, isSpoken, normalizeAnswer, type Grade } from "@/lib/grading";
import { CEFR_ORDER, SKILLS } from "@/lib/labels";
import type { CheckedAnswer, PlayerExercise, PlayerSession } from "@/lib/player-types";
import { PLANS } from "@/lib/plans";
import { shuffle } from "@/lib/shuffle";
import { sessionXp } from "@/lib/xp";
import { gradeOpenAnswer } from "../ai/grade-open";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { badRequest, conflict, locked, notFound, planLimit } from "../errors";
import { grantAchievements, recordActivity } from "./activity";
import { audioUrl } from "./audio-url";
import { EARNS_HEART, earnHeart, heartsOf, loseHeart, newWordCheck, noHearts } from "./hearts";
import { findLesson, getLearningPath, recommendLessons } from "./path";
import { consume, refund } from "./usage";

export const startInput = z.object({
  kind: z.enum(["LESSON", "LESSON_TEST", "GRAMMAR_PRACTICE", "GRAMMAR_TEST", "LISTENING", "READING", "ASSESSMENT", "DAILY_QUIZ", "MISTAKES", "AI_PRACTICE", "FILM"]),
  refId: z.string().max(64).optional(),
});

/** Anything above this score finishes a lesson and unlocks the next one. */
export const LESSON_PASS = 60;
export const TEST_PASS = 70;
const QUIZ_SIZE = 10;
const MAX_SECONDS_PER_QUESTION = 120;

const withQuestions = {
  audio: true,
  listening: { select: { audioId: true } },
  questions: { orderBy: { order: "asc" }, include: { answers: { orderBy: { order: "asc" } } } },
} satisfies Prisma.ExerciseInclude;

type FullExercise = Prisma.ExerciseGetPayload<{ include: typeof withQuestions }>;

interface Plan {
  titleKa: string;
  mode: SessionMode;
  exercises: FullExercise[];
  /** Limits the session to some questions of the chosen exercises. */
  questionIds?: string[];
}

const ordered = { include: withQuestions, orderBy: { order: "asc" as const } };

// ── Choosing the exercises ──────────────────────────────────────────

async function planLesson(user: CurrentUser, lessonId: string, test: boolean): Promise<Plan> {
  const found = findLesson(await getLearningPath(user), lessonId);
  if (!found || found.lesson.state === "soon") throw notFound("გაკვეთილი ვერ მოიძებნა");
  if (found.lesson.state === "locked") {
    throw found.level.needsPremium
      ? planLimit("ეს დონე პრემიუმ გეგმაშია.")
      : locked("ჯერ დაასრულე წინა გაკვეთილები.");
  }
  if (test && found.lesson.state !== "completed") throw locked("ტესტი გაკვეთილის დასრულების შემდეგ იხსნება.");
  const exercises = await db.exercise.findMany({ where: { lessonId }, ...ordered });
  return {
    titleKa: test ? `ტესტი: ${found.lesson.titleKa}` : found.lesson.titleKa,
    mode: test ? "TEST" : "PRACTICE",
    exercises: test ? exercises.filter((e) => !isSpoken(e.type) && !isOpenEnded(e.type)) : exercises,
  };
}

async function planGrammar(user: CurrentUser, topicId: string, test: boolean): Promise<Plan> {
  const topic = await db.grammarTopic.findFirst({ where: { id: topicId, isPublished: true } });
  if (!topic) throw notFound("თემა ვერ მოიძებნა");
  if (topic.isPremium && !PLANS[user.tier].premiumContent) throw planLimit("ეს თემა პრემიუმ გეგმაშია.");
  return {
    titleKa: test ? `ტესტი: ${topic.titleKa}` : topic.titleKa,
    mode: test ? "TEST" : "PRACTICE",
    exercises: await db.exercise.findMany({ where: { grammarTopicId: topicId, purpose: test ? "TEST" : "PRACTICE" }, ...ordered }),
  };
}

async function planListening(user: CurrentUser, listeningId: string): Promise<Plan> {
  const item = await db.listeningItem.findFirst({ where: { id: listeningId, isPublished: true } });
  if (!item) throw notFound("ჩანაწერი ვერ მოიძებნა");
  if (item.isPremium && !PLANS[user.tier].premiumContent) throw planLimit("ეს ჩანაწერი პრემიუმ გეგმაშია.");
  return { titleKa: item.titleKa, mode: "PRACTICE", exercises: await db.exercise.findMany({ where: { listeningId }, ...ordered }) };
}

async function planReading(readingId: string): Promise<Plan> {
  const text = await db.readingText.findFirst({ where: { id: readingId, isPublished: true } });
  if (!text) throw notFound("ტექსტი ვერ მოიძებნა");
  return { titleKa: text.titleKa, mode: "PRACTICE", exercises: await db.exercise.findMany({ where: { readingId }, ...ordered }) };
}

async function planFilm(filmId: string): Promise<Plan> {
  const clip = await db.filmClip.findFirst({ where: { id: filmId, isPublished: true } });
  if (!clip) throw notFound("მონაკვეთი ვერ მოიძებნა");
  return { titleKa: clip.titleKa, mode: "PRACTICE", exercises: await db.exercise.findMany({ where: { filmId }, ...ordered }) };
}

async function planAssessment(user: CurrentUser, id: string): Promise<Plan> {
  const assessment = await db.assessment.findFirst({
    where: { id, isPublished: true },
    include: { exercises: { orderBy: { order: "asc" }, include: { exercise: { include: withQuestions } } } },
  });
  if (!assessment) throw notFound("ტესტი ვერ მოიძებნა");
  if (assessment.kind === "UNIT_EXAM" || assessment.kind === "LEVEL_EXAM") {
    const path = await getLearningPath(user);
    const exams = (path?.levels ?? []).flatMap((l) => [l.exam, ...l.units.map((u) => u.exam)]);
    const exam = exams.find((e) => e?.id === id);
    if (!exam?.unlocked && !exam?.passed) throw locked("გამოცდა ყველა წინა გაკვეთილის დასრულების შემდეგ იხსნება.");
  }
  return { titleKa: assessment.titleKa, mode: "TEST", exercises: assessment.exercises.map((e) => e.exercise) };
}

async function planDailyQuiz(user: CurrentUser): Promise<Plan> {
  const upTo = CEFR_ORDER.slice(0, CEFR_ORDER.indexOf(user.profile.currentLevel) + 1);
  const pool = await db.exercise.findMany({
    where: {
      type: { notIn: ["WRITE_PARAGRAPH", "SPEAKING_QUESTION", "PRONUNCIATION", "READ_ANSWER"] },
      OR: [
        { lesson: { progress: { some: { userId: user.id } } } },
        { grammarTopic: { isPublished: true, isPremium: false, cefr: { in: upTo } } },
      ],
    },
    select: { id: true, questions: { select: { id: true } } },
  });
  const picked: string[] = [];
  let questions = 0;
  for (const exercise of shuffle(pool)) {
    if (questions >= QUIZ_SIZE) break;
    if (questions + exercise.questions.length > QUIZ_SIZE + 2) continue;
    picked.push(exercise.id);
    questions += exercise.questions.length;
  }
  return { titleKa: "დღის ქვიზი", mode: "TEST", exercises: await db.exercise.findMany({ where: { id: { in: picked } }, include: withQuestions }) };
}

async function planMistakes(user: CurrentUser): Promise<Plan> {
  const mistakes = await db.userMistake.findMany({
    where: { userId: user.id, resolvedAt: null, question: { exercise: { type: { notIn: ["WRITE_PARAGRAPH", "SPEAKING_QUESTION"] } } } },
    orderBy: { lastWrongAt: "asc" },
    take: QUIZ_SIZE,
    include: { question: { select: { exerciseId: true } } },
  });
  return {
    titleKa: "შეცდომების გამეორება",
    mode: "PRACTICE",
    exercises: await db.exercise.findMany({ where: { id: { in: mistakes.map((m) => m.question.exerciseId) } }, include: withQuestions }),
    questionIds: mistakes.map((m) => m.questionId),
  };
}

async function planAiPractice(user: CurrentUser): Promise<Plan> {
  const latest = await db.exercise.findMany({ where: { ownerId: user.id }, include: withQuestions, orderBy: { order: "desc" }, take: 6 });
  return { titleKa: "პერსონალური ვარჯიში", mode: "PRACTICE", exercises: latest };
}

function plan(user: CurrentUser, kind: SessionKind, refId: string | undefined): Promise<Plan> {
  if (kind === "DAILY_QUIZ") return planDailyQuiz(user);
  if (kind === "MISTAKES") return planMistakes(user);
  if (kind === "AI_PRACTICE") return planAiPractice(user);
  if (!refId) throw badRequest("მასალა არ არის მითითებული");
  switch (kind) {
    case "LESSON":
    case "LESSON_TEST":
      return planLesson(user, refId, kind === "LESSON_TEST");
    case "GRAMMAR_PRACTICE":
    case "GRAMMAR_TEST":
      return planGrammar(user, refId, kind === "GRAMMAR_TEST");
    case "LISTENING":
      return planListening(user, refId);
    case "READING":
      return planReading(refId);
    case "FILM":
      return planFilm(refId);
    case "ASSESSMENT":
      return planAssessment(user, refId);
  }
}

// ── What the browser is allowed to see ──────────────────────────────

/** Strips every hint about the right answer before an exercise leaves the server. */
export function toPlayerExercise(exercise: FullExercise, questionIds?: ReadonlySet<string>): PlayerExercise {
  const matchOptions = isMatching(exercise.type)
    ? shuffle(exercise.questions.flatMap((q) => q.answers.filter((a) => a.isCorrect).slice(0, 1))).map(({ id, text }) => ({ id, text }))
    : null;
  const audioId = exercise.audioId ?? exercise.listening?.audioId ?? null;
  return {
    id: exercise.id,
    type: exercise.type,
    skill: exercise.skill,
    instructionKa: exercise.instructionKa,
    passage: exercise.passage,
    points: exercise.points,
    audioUrl: audioId ? audioUrl(audioId) : null,
    questions: exercise.questions
      .filter((q) => !questionIds || questionIds.has(q.id))
      .map((q) => ({
        id: q.id,
        prompt: q.prompt,
        promptKa: q.promptKa,
        emoji: q.emoji,
        imageUrl: q.imageUrl,
        minWords: q.minWords,
        options:
          matchOptions ?? (isChoice(exercise.type, q.answers) ? shuffle(q.answers).map(({ id, text }) => ({ id, text })) : null),
        tokens: tilesFor(exercise.type, q.answers),
      })),
  };
}

function tilesFor(type: FullExercise["type"], answers: { text: string; isCorrect: boolean }[]): string[] | null {
  if (type !== "ORDER_WORDS" && type !== "TRANSLATE_TO_NATIVE") return null;
  const correct = answers.find((a) => a.isCorrect)?.text ?? "";
  const words = correct.replace(/[.,!?;:„“"”]/g, " ").split(/\s+/).filter(Boolean);
  const distractors = answers.filter((a) => !a.isCorrect).flatMap((a) => a.text.split(/\s+/));
  const tiles = shuffle([...words, ...distractors]);
  // A lucky shuffle must not hand over the finished sentence.
  if (tiles.length > 1 && normalizeAnswer(tiles.join(" ")) === normalizeAnswer(correct)) tiles.push(tiles.shift()!);
  return tiles;
}

async function toPlayerSession(
  user: CurrentUser,
  session: { id: string; kind: SessionKind; mode: SessionMode; titleKa: string; refId: string | null; questionIds: string[] },
  exercises: FullExercise[],
): Promise<PlayerSession> {
  const assessment = session.kind === "ASSESSMENT" && session.refId ? await db.assessment.findUnique({ where: { id: session.refId } }) : null;
  const ids = new Set(session.questionIds);
  return {
    id: session.id,
    kind: session.kind,
    mode: session.mode,
    titleKa: session.titleKa,
    minutes: assessment?.minutes ?? null,
    accent: user.profile.accent,
    hearts: session.kind === "LESSON" ? (heartsOf(user)?.count ?? null) : null,
    exercises: exercises.map((e) => toPlayerExercise(e, ids)).filter((e) => e.questions.length > 0),
  };
}

// ── Session lifecycle ───────────────────────────────────────────────

export async function startSession(user: CurrentUser, input: z.infer<typeof startInput>): Promise<PlayerSession> {
  const chosen = await plan(user, input.kind, input.refId);
  if (input.kind === "LESSON" && heartsOf(user)?.count === 0) throw noHearts();
  const questionIds = chosen.questionIds ?? chosen.exercises.flatMap((e) => e.questions.map((q) => q.id));
  if (questionIds.length === 0) throw notFound(input.kind === "MISTAKES" ? "გასასწორებელი შეცდომა არ გაქვს. ყოჩაღ!" : "აქ სავარჯიშოები ჯერ არ არის.");

  if (input.kind === "LESSON") await consume(user, "lesson");
  try {
    const session = await db.$transaction(async (tx) => {
      // Starting again abandons the unfinished attempt at the same material.
      await tx.learningSession.deleteMany({ where: { userId: user.id, kind: input.kind, refId: input.refId ?? null, completedAt: null } });
      if (input.kind === "LESSON") {
        await tx.userProgress.upsert({
          where: { userId_lessonId: { userId: user.id, lessonId: input.refId! } },
          create: { userId: user.id, lessonId: input.refId! },
          update: {},
        });
      }
      return tx.learningSession.create({
        data: {
          userId: user.id,
          kind: input.kind,
          mode: chosen.mode,
          refId: input.refId,
          titleKa: chosen.titleKa,
          exerciseIds: chosen.exercises.map((e) => e.id),
          questionIds,
        },
      });
    });
    return await toPlayerSession(user, session, chosen.exercises);
  } catch (error) {
    if (input.kind === "LESSON") await refund(user, "lesson");
    throw error;
  }
}

export const answerInput = z.object({
  questionId: z.string().max(64),
  response: z.string().max(4000),
  skipped: z.boolean().default(false),
  /** Another go at a question missed earlier in the session. It is graded, but score and points stay as they were. */
  retry: z.boolean().default(false),
});

export async function submitAnswer(
  user: CurrentUser,
  sessionId: string,
  input: z.input<typeof answerInput>,
): Promise<CheckedAnswer | { questionId: string; recorded: true }> {
  const session = await db.learningSession.findFirst({ where: { id: sessionId, userId: user.id } });
  if (!session) throw notFound("სესია ვერ მოიძებნა");
  if (session.completedAt) throw conflict("ეს სესია უკვე დასრულებულია");
  if (!session.questionIds.includes(input.questionId)) throw badRequest("კითხვა ამ სესიას არ ეკუთვნის");

  const question = await db.question.findUnique({ where: { id: input.questionId }, include: { answers: { orderBy: { order: "asc" } }, exercise: true } });
  if (!question) throw notFound("კითხვა ვერ მოიძებნა");
  const { exercise } = question;
  if (input.retry) {
    if (session.mode === "TEST" || isOpenEnded(exercise.type)) throw badRequest("ამ კითხვას ხელახლა ვერ უპასუხებ");
    if (!(await db.exerciseAttempt.findUnique({ where: { sessionId_questionId: { sessionId, questionId: question.id } } }))) throw badRequest("ჯერ კითხვას პირველად უპასუხე");
    return { questionId: question.id, skipped: false, points: 0, ...gradeAnswer(exercise.type, question, input.response) };
  }
  if (input.skipped && !isSpoken(exercise.type)) throw badRequest("ამ სავარჯიშოს გამოტოვება არ შეიძლება");

  // Hearts are at stake in lessons only. A matching board costs one heart however many pairs are wrong,
  // and speech never does: recognition can mishear a good answer. Neither does a word met for the first time.
  const board = isMatching(exercise.type) ? await db.exerciseAttempt.findMany({ where: { sessionId, exerciseId: exercise.id }, select: { isCorrect: true, question: { include: { answers: true } } } }) : [];
  const atStake = session.kind === "LESSON" && heartsOf(user) !== null;
  if (atStake && board.length === 0 && heartsOf(user)!.count === 0) throw noHearts();

  let grade: Grade;
  if (input.skipped) {
    grade = { isCorrect: false, score: 0, correctAnswer: question.answers.find((a) => a.isCorrect)?.text ?? question.prompt, feedbackKa: "სავარჯიშო გამოტოვებულია და ქულაში არ ითვლება." };
  } else {
    grade = gradeAnswer(exercise.type, question, input.response);
    if (isOpenEnded(exercise.type) && grade.isCorrect) {
      grade = (await gradeOpenAnswer(user, exercise.type, question.prompt, input.response, grade)) ?? grade;
    }
  }
  const points = input.skipped ? 0 : Math.round((exercise.points * grade.score) / 100 / (isMatching(exercise.type) ? Math.max(1, await db.question.count({ where: { exerciseId: exercise.id } })) : 1));

  const mistake = atStake && !input.skipped && !grade.isCorrect && !isSpoken(exercise.type);
  const isNew = mistake ? await newWordCheck(user.id, exercise, session) : () => false;
  const spared = mistake && isNew(question);
  const costsHeart = mistake && !spared && board.every((a) => a.isCorrect || isNew(a.question));

  const hearts = await db.$transaction(async (tx) => {
    const { count } = await tx.exerciseAttempt.createMany({
      data: {
        userId: user.id,
        sessionId,
        exerciseId: exercise.id,
        questionId: question.id,
        skill: exercise.skill,
        response: input.response,
        skipped: input.skipped,
        isCorrect: grade.isCorrect,
        score: grade.score,
        points,
        feedbackKa: grade.feedbackKa,
      },
      skipDuplicates: true,
    });
    if (count === 0) throw conflict("ამ კითხვას უკვე უპასუხე");
    if (input.skipped) return undefined;
    const key = { userId_questionId: { userId: user.id, questionId: question.id } };
    if (grade.isCorrect) {
      await tx.userMistake.updateMany({ where: { userId: user.id, questionId: question.id, resolvedAt: null }, data: { resolvedAt: new Date() } });
    } else {
      await tx.userMistake.upsert({
        where: key,
        create: { userId: user.id, questionId: question.id, response: input.response },
        update: { response: input.response, count: { increment: 1 }, lastWrongAt: new Date(), resolvedAt: null },
      });
      if (costsHeart) return loseHeart(tx, user.id);
    }
    return undefined;
  });
  // A lesson cut short by the last heart does not use up one of today's lessons.
  if (hearts === 0 && (await db.exerciseAttempt.count({ where: { sessionId } })) < session.questionIds.length) await refund(user, "lesson");

  if (session.mode === "TEST") return { questionId: question.id, recorded: true };
  return { questionId: question.id, skipped: Boolean(input.skipped), points, hearts, ...(spared && { spared }), ...grade };
}

export async function finishSession(user: CurrentUser, sessionId: string) {
  const session = await db.learningSession.findFirst({ where: { id: sessionId, userId: user.id }, include: { attempts: true } });
  if (!session) throw notFound("სესია ვერ მოიძებნა");
  if (session.completedAt) return { sessionId, score: session.score ?? 0, xp: session.xp, earnedHeart: false, achievements: [] };

  const { attempts } = session;
  // An editor may have removed a question after the session began, so only existing ones are expected.
  if (session.mode === "PRACTICE" && attempts.length < session.questionIds.length && attempts.length < (await db.question.count({ where: { id: { in: session.questionIds } } }))) {
    throw badRequest("ჯერ ყველა კითხვას უპასუხე");
  }

  const skipped = attempts.filter((a) => a.skipped).length;
  const counted = session.questionIds.length - skipped;
  // In a test, a question left blank scores zero.
  const score = counted > 0 ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / counted) : 0;
  const correct = attempts.filter((a) => a.isCorrect).length;
  const now = new Date();
  const seconds = Math.min(Math.round((now.getTime() - session.startedAt.getTime()) / 1000), session.questionIds.length * MAX_SECONDS_PER_QUESTION);

  const repeated =
    session.refId !== null &&
    (await db.learningSession.count({ where: { userId: user.id, kind: session.kind, refId: session.refId, completedAt: { not: null } } })) > 0;
  const xp = sessionXp(attempts.reduce((sum, a) => sum + a.points, 0), counted > 0 ? score : 0, repeated);
  const assessment = session.kind === "ASSESSMENT" && session.refId ? await db.assessment.findUnique({ where: { id: session.refId }, include: { level: true } }) : null;
  const passed = score >= (assessment?.passScore ?? TEST_PASS);
  const lessonDone = session.kind === "LESSON" && counted > 0 && score >= LESSON_PASS;

  let earnedHeart = false;
  await db.$transaction(async (tx) => {
    const { count } = await tx.learningSession.updateMany({ where: { id: sessionId, completedAt: null }, data: { completedAt: now, seconds, score, xp } });
    if (count === 0) throw conflict("ეს სესია უკვე დასრულებულია");

    if (session.kind === "LESSON" && session.refId) {
      const key = { userId_lessonId: { userId: user.id, lessonId: session.refId } };
      const progress = await tx.userProgress.findUnique({ where: key });
      await tx.userProgress.upsert({
        where: key,
        create: { userId: user.id, lessonId: session.refId, bestScore: score, seconds, completions: lessonDone ? 1 : 0, status: lessonDone ? "COMPLETED" : "IN_PROGRESS", completedAt: lessonDone ? now : null },
        update: {
          bestScore: Math.max(score, progress?.bestScore ?? 0),
          seconds: { increment: seconds },
          ...(lessonDone ? { status: "COMPLETED", completions: { increment: 1 }, completedAt: progress?.completedAt ?? now } : {}),
        },
      });
      if (lessonDone) await introduceWords(tx, user.id, session.refId);
    }

    if (session.mode === "TEST") {
      await tx.testResult.create({
        data: { userId: user.id, sessionId, assessmentId: assessment?.id, score, correct, total: counted, passed, bySkill: await skillBreakdown(tx, session.questionIds, attempts) },
      });
      if (assessment?.kind === "LEVEL_EXAM" && passed && assessment.level) await promote(tx, user, assessment.level.cefr);
    }
    await recordActivity(tx, user.id, { xp, reason: session.kind.toLowerCase(), refId: session.refId ?? undefined, seconds, lessons: lessonDone ? 1 : 0 });
    if (EARNS_HEART.includes(session.kind) && score >= LESSON_PASS) {
      const before = heartsOf(user);
      const after = await earnHeart(tx, user.id);
      earnedHeart = before !== null && after > before.count;
    }
  });

  return { sessionId, score, xp, earnedHeart, achievements: await grantAchievements(user.id) };
}

/** Words met in a finished lesson join the review deck. */
async function introduceWords(tx: Prisma.TransactionClient, userId: string, lessonId: string) {
  const words = await tx.lessonVocabulary.findMany({ where: { lessonId } });
  await tx.userVocabulary.createMany({ data: words.map((w) => ({ userId, vocabularyId: w.vocabularyId })), skipDuplicates: true });
}

async function promote(tx: Prisma.TransactionClient, user: CurrentUser, passedLevel: (typeof CEFR_ORDER)[number]) {
  const next = CEFR_ORDER[CEFR_ORDER.indexOf(passedLevel) + 1];
  if (next && CEFR_ORDER.indexOf(next) > CEFR_ORDER.indexOf(user.profile.currentLevel)) {
    await tx.userProfile.update({ where: { userId: user.id }, data: { currentLevel: next } });
  }
}

type Breakdown = Partial<Record<Skill, { correct: number; total: number }>>;

async function skillBreakdown(tx: Prisma.TransactionClient, questionIds: string[], attempts: { questionId: string; isCorrect: boolean; skipped: boolean }[]) {
  const questions = await tx.question.findMany({ where: { id: { in: questionIds } }, select: { id: true, exercise: { select: { skill: true } } } });
  const byQuestion = new Map(attempts.map((a) => [a.questionId, a]));
  const result: Breakdown = {};
  for (const q of questions) {
    const attempt = byQuestion.get(q.id);
    if (attempt?.skipped) continue;
    const entry = (result[q.exercise.skill] ??= { correct: 0, total: 0 });
    entry.total++;
    if (attempt?.isCorrect) entry.correct++;
  }
  return result;
}

/** Everything the results page needs. */
export async function getSessionResult(user: CurrentUser, sessionId: string) {
  const session = await db.learningSession.findFirst({ where: { id: sessionId, userId: user.id, completedAt: { not: null } }, include: { attempts: true, testResult: { include: { assessment: { select: { kind: true, level: { select: { cefr: true } } } } } } } });
  if (!session) return null;
  const questions = await db.question.findMany({ where: { id: { in: session.questionIds } }, include: { answers: true, exercise: true } });
  const byId = new Map(questions.map((q) => [q.id, q]));
  const attempts = new Map(session.attempts.map((a) => [a.questionId, a]));

  const items = session.questionIds.flatMap((id) => {
    const q = byId.get(id);
    if (!q) return [];
    const attempt = attempts.get(id);
    const picked = q.answers.find((a) => a.id === attempt?.response)?.text ?? questions.flatMap((x) => x.answers).find((a) => a.id === attempt?.response)?.text;
    return [{
      id,
      type: q.exercise.type,
      skill: q.exercise.skill,
      prompt: q.emoji && !q.prompt ? q.emoji : q.prompt,
      emoji: q.emoji,
      response: picked ?? attempt?.response ?? "",
      correctAnswer: q.answers.find((a) => a.isCorrect)?.text ?? q.prompt,
      explanationKa: attempt?.feedbackKa || q.explanationKa,
      isCorrect: attempt?.isCorrect ?? false,
      skipped: attempt?.skipped ?? false,
      score: attempt?.score ?? 0,
    }];
  });

  const bySkill = SKILLS.flatMap((skill) => {
    const rows = items.filter((i) => i.skill === skill && !i.skipped);
    return rows.length === 0 ? [] : [{ skill, total: rows.length, correct: rows.filter((r) => r.isCorrect).length, percent: Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) }];
  });
  const weak = bySkill.filter((s) => s.percent < 80).sort((a, b) => a.percent - b.percent).map((s) => s.skill);
  const path = await getLearningPath(user);
  return { session, items, bySkill, weak, recommended: recommendLessons(path, weak) };
}
