import "server-only";
import type { SessionKind } from "@/generated/prisma/enums";
import { normalizeAnswer } from "@/lib/grading";
import { changeHearts, heartsNow, type Hearts } from "@/lib/hearts";
import type { CurrentUser } from "../auth/session";
import { db, type Tx } from "../db";
import { AppError } from "../errors";

/** Finishing one of these brings a heart back, so a learner who ran out always has something useful to do. */
export const EARNS_HEART: SessionKind[] = ["MISTAKES", "GRAMMAR_PRACTICE", "LISTENING", "READING", "FILM"];

/** Null for learners whose hearts never run out. */
export const heartsOf = (user: CurrentUser): Hearts | null => (user.tier === "PREMIUM" ? null : heartsNow(user.profile));

export const noHearts = () => new AppError(403, "NO_HEARTS", "გულები დაგიმთავრდა. დაელოდე ან ივარჯიშე და დაიბრუნე.");

interface Asked {
  prompt: string;
  answers: { text: string; isCorrect: boolean }[];
}

/**
 * Tells which questions of a lesson exercise ask about a word the learner has not met yet; a mistake there costs no heart.
 * A word is met once it is in the learner's deck or an earlier exercise of the lesson has asked about it.
 */
export async function newWordCheck(userId: string, exercise: { id: string; lessonId: string | null }, session: { id: string; startedAt: Date }): Promise<(question: Asked) => boolean> {
  if (!exercise.lessonId) return () => false;
  const asked = { select: { question: { select: { prompt: true, answers: { select: { text: true, isCorrect: true } } } } } };
  const [links, attempts, missed] = await Promise.all([
    db.lessonVocabulary.findMany({
      where: { lessonId: exercise.lessonId, vocabulary: { learners: { none: { userId } } } },
      select: { vocabulary: { select: { word: true } } },
    }),
    // The exercise being answered is left out, because pairs of one board are sent one after another.
    db.exerciseAttempt.findMany({
      where: { userId, skipped: false, exercise: { lessonId: exercise.lessonId }, NOT: { sessionId: session.id, exerciseId: exercise.id } },
      ...asked,
    }),
    // Starting a lesson again deletes the attempts of the abandoned one, but its mistakes stay.
    // One session counts a question once, so a count above one also comes from an earlier try.
    db.userMistake.findMany({ where: { userId, OR: [{ lastWrongAt: { lt: session.startedAt } }, { count: { gt: 1 } }], question: { exercise: { lessonId: exercise.lessonId } } }, ...asked }),
  ]);
  const about = (q: Asked) => [q.prompt, ...q.answers.filter((a) => a.isCorrect).map((a) => a.text)].map(normalizeAnswer);
  const met = new Set([...attempts, ...missed].flatMap((a) => about(a.question)));
  const fresh = new Set(links.map((l) => normalizeAnswer(l.vocabulary.word)).filter((word) => !met.has(word)));
  return (question) => about(question).some((text) => fresh.has(text));
}

async function change(tx: Tx, userId: string, delta: number): Promise<number> {
  // Locked, so that two answers sent at once cannot spend the same heart.
  await tx.$queryRaw`SELECT 1 FROM "UserProfile" WHERE "userId" = ${userId} FOR UPDATE`;
  const profile = await tx.userProfile.findUniqueOrThrow({ where: { userId } });
  const data = changeHearts(profile, delta);
  await tx.userProfile.update({ where: { userId }, data });
  return data.hearts;
}

export const loseHeart = (tx: Tx, userId: string) => change(tx, userId, -1);
export const earnHeart = (tx: Tx, userId: string) => change(tx, userId, 1);
