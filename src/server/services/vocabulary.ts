import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import type { Accent } from "@/generated/prisma/enums";
import { CEFR_ORDER } from "@/lib/labels";
import { review } from "@/lib/srs";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { conflict, notFound } from "../errors";
import { grantAchievements, recordActivity } from "./activity";
import { audioUrl } from "./audio-url";

export const XP_PER_REVIEW = 2;
const REVIEW_BATCH = 20;
export const PAGE_SIZE = 24;
export const STUDY_BATCH = 10;

type Row = Prisma.VocabularyGetPayload<{ include: { category: true; learners: true } }>;

export function toWord(row: Row, accent: Accent) {
  const mine = row.learners[0];
  const preferred = accent === "GB" ? (row.audioGbId ?? row.audioUsId) : (row.audioUsId ?? row.audioGbId);
  return {
    id: row.id,
    word: row.word,
    translationKa: row.translationKa,
    partOfSpeech: row.partOfSpeech,
    ipa: row.ipa,
    definitionEn: row.definitionEn,
    exampleEn: row.exampleEn,
    exampleKa: row.exampleKa,
    synonyms: row.synonyms,
    antonyms: row.antonyms,
    emoji: row.emoji,
    cefr: row.cefr,
    category: row.category?.titleKa ?? null,
    audioUrl: preferred ? audioUrl(preferred) : null,
    isOwn: row.ownerId !== null,
    isSaved: mine?.isSaved ?? false,
    status: mine?.status ?? null,
    dueAt: mine?.dueAt.toISOString() ?? null,
  };
}
export type Word = ReturnType<typeof toWord>;

/** Ids grow with time, so this keeps the order of the course: Monday before Tuesday, one before two. */
const IN_COURSE_ORDER = { id: "asc" } as const;

const includeFor = (userId: string) => ({ category: true, learners: { where: { userId } } });
const visibleTo = (userId: string): Prisma.VocabularyWhereInput => ({ OR: [{ ownerId: null }, { ownerId: userId }] });

export async function searchWords(user: CurrentUser, filter: { q?: string; category?: string; level?: string; saved?: boolean; page: number }) {
  const where: Prisma.VocabularyWhereInput = {
    AND: [
      visibleTo(user.id),
      filter.q ? { OR: [{ word: { contains: filter.q, mode: "insensitive" } }, { translationKa: { contains: filter.q } }] } : {},
      filter.category ? { category: { slug: filter.category } } : {},
      filter.level ? { cefr: filter.level as Row["cefr"] } : {},
      filter.saved ? { learners: { some: { userId: user.id, isSaved: true } } } : {},
    ],
  };
  const [total, rows] = await Promise.all([
    db.vocabulary.count({ where }),
    db.vocabulary.findMany({ where, include: includeFor(user.id), orderBy: [{ cefr: "asc" }, filter.category ? IN_COURSE_ORDER : { word: "asc" }], skip: (filter.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  return { total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), words: rows.map((r) => toWord(r, user.profile.accent)) };
}

export async function wordsByIds(user: CurrentUser, ids: string[]) {
  const rows = await db.vocabulary.findMany({ where: { id: { in: ids } }, include: includeFor(user.id) });
  return rows.map((r) => toWord(r, user.profile.accent));
}

export async function deckSummary(userId: string) {
  const now = new Date();
  const [due, learning, learned, saved] = await Promise.all([
    db.userVocabulary.count({ where: { userId, dueAt: { lte: now } } }),
    db.userVocabulary.count({ where: { userId, status: { not: "LEARNED" } } }),
    db.userVocabulary.count({ where: { userId, status: "LEARNED" } }),
    db.userVocabulary.count({ where: { userId, isSaved: true } }),
  ]);
  return { due, learning, learned, saved };
}

export async function dueWords(user: CurrentUser) {
  const rows = await db.userVocabulary.findMany({
    where: { userId: user.id, dueAt: { lte: new Date() } },
    orderBy: { dueAt: "asc" },
    take: REVIEW_BATCH,
    include: { vocabulary: { include: includeFor(user.id) } },
  });
  return rows.map((r) => toWord(r.vocabulary, user.profile.accent));
}

/** Every topic with its size and how many of its words the learner has already met. */
export async function listTopics(userId: string) {
  const [topics, met] = await Promise.all([
    db.vocabularyCategory.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { words: { where: { ownerId: null } } } } } }),
    db.vocabulary.groupBy({ by: ["categoryId"], where: { ownerId: null, learners: { some: { userId } } }, _count: true }),
  ]);
  const metBy = new Map(met.map((m) => [m.categoryId, m._count]));
  return topics.map((t) => ({ slug: t.slug, titleKa: t.titleKa, emoji: t.emoji, total: t._count.words, met: metBy.get(t.id) ?? 0 }));
}

export const studyInput = z.object({ category: z.string().min(1).max(80), level: z.enum(CEFR_ORDER).optional() });

const newWords = (userId: string, { category, level }: z.infer<typeof studyInput>): Prisma.VocabularyWhereInput => ({
  ownerId: null, category: { slug: category }, cefr: level, learners: { none: { userId } },
});

export const countNewWords = (userId: string, input: z.infer<typeof studyInput>) => db.vocabulary.count({ where: newWords(userId, input) });

/** Adds the next unseen words of a topic to the review deck, easiest first. */
export async function studyTopic(user: CurrentUser, input: z.infer<typeof studyInput>) {
  const rows = await db.vocabulary.findMany({ where: newWords(user.id, input), orderBy: [{ cefr: "asc" }, IN_COURSE_ORDER], take: STUDY_BATCH, select: { id: true } });
  await db.userVocabulary.createMany({ data: rows.map((r) => ({ userId: user.id, vocabularyId: r.id })), skipDuplicates: true });
  return { added: rows.length };
}

async function visibleWord(userId: string, id: string) {
  const word = await db.vocabulary.findFirst({ where: { id, ...visibleTo(userId) } });
  if (!word) throw notFound("სიტყვა ვერ მოიძებნა");
  return word;
}

export async function setSaved(userId: string, vocabularyId: string, isSaved: boolean) {
  await visibleWord(userId, vocabularyId);
  await db.userVocabulary.upsert({
    where: { userId_vocabularyId: { userId, vocabularyId } },
    create: { userId, vocabularyId, isSaved },
    update: { isSaved },
  });
  return { isSaved };
}

export const ownWordInput = z.object({
  word: z.string().trim().min(1, "ჩაწერე სიტყვა").max(80),
  translationKa: z.string().trim().min(1, "ჩაწერე თარგმანი").max(120),
  exampleEn: z.string().trim().max(300).default(""),
});

export async function addOwnWord(user: CurrentUser, input: z.infer<typeof ownWordInput>) {
  const exists = await db.vocabulary.findFirst({ where: { ownerId: user.id, word: { equals: input.word, mode: "insensitive" }, translationKa: input.translationKa } });
  if (exists) throw conflict("ეს სიტყვა უკვე დამატებული გაქვს");
  return db.vocabulary.create({
    data: { ...input, ownerId: user.id, cefr: user.profile.currentLevel, learners: { create: { userId: user.id, isSaved: true } } },
    select: { id: true },
  });
}

export async function removeOwnWord(userId: string, id: string) {
  const { count } = await db.vocabulary.deleteMany({ where: { id, ownerId: userId } });
  if (count === 0) throw notFound("სიტყვა ვერ მოიძებნა");
}

export const reviewInput = z.object({ grade: z.enum(["again", "hard", "good", "easy"]) });

export async function reviewWord(user: CurrentUser, vocabularyId: string, input: z.infer<typeof reviewInput>) {
  await visibleWord(user.id, vocabularyId);
  const key = { userId_vocabularyId: { userId: user.id, vocabularyId } };
  const current = await db.userVocabulary.findUnique({ where: key });
  if (!current) throw notFound("სიტყვა შენს სიაში არ არის");
  // Only a due card earns XP, so replaying a request cannot farm points.
  const wasDue = current.dueAt <= new Date();
  const next = review(current, input.grade);
  await db.$transaction(async (tx) => {
    await tx.userVocabulary.update({ where: key, data: { ...next, lastReviewedAt: new Date() } });
    if (wasDue) await recordActivity(tx, user.id, { xp: XP_PER_REVIEW, reason: "vocabulary", refId: vocabularyId, seconds: 8, wordsReviewed: 1 });
  });
  return { dueAt: next.dueAt, intervalDays: next.intervalDays, achievements: wasDue ? await grantAchievements(user.id) : [] };
}
