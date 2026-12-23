import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { ExerciseType, Skill } from "@/generated/prisma/enums";
import type { ExerciseParent } from "@/lib/admin/resources";
import { exerciseProblem } from "@/lib/admin/exercise-rules";
import type { CurrentUser } from "../../auth/session";
import { db } from "../../db";
import { badRequest, conflict, notFound } from "../../errors";
import { audit } from "./audit";

const id = z.string().max(64);
export const exerciseInput = z.object({
  type: z.enum(ExerciseType),
  skill: z.enum(Skill),
  purpose: z.enum(["PRACTICE", "TEST"]).default("PRACTICE"),
  instructionKa: z.string().trim().min(1, "დაწერე ინსტრუქცია").max(500),
  passage: z.string().trim().max(20_000).nullish().transform((v) => v || null),
  points: z.number().int().min(1, "ქულა მინიმუმ 1 უნდა იყოს").max(100, "ქულა მაქსიმუმ 100 უნდა იყოს"),
  audioId: id.nullish().transform((v) => v || null),
  questions: z
    .array(
      z.object({
        id: id.optional(),
        prompt: z.string().trim().max(4000),
        promptKa: z.string().trim().max(4000).nullish().transform((v) => v || null),
        emoji: z.string().trim().max(8).nullish().transform((v) => v || null),
        imageUrl: z.union([z.literal(""), z.url({ protocol: /^https$/, error: "სურათის ბმული https:// მისამართი უნდა იყოს" })]).nullish().transform((v) => v || null),
        explanationKa: z.string().trim().max(2000).default(""),
        minWords: z.number().int().min(1).max(2000).nullish().transform((v) => v ?? null),
        answers: z.array(z.object({ text: z.string().trim().min(1, "პასუხი ცარიელია").max(4000), isCorrect: z.boolean() })).max(12),
      }),
    )
    .min(1, "დაამატე მინიმუმ ერთი კითხვა")
    .max(40),
});
export type ExerciseInput = z.infer<typeof exerciseInput>;

export const createExerciseInput = exerciseInput.extend({
  parent: z.enum(["lessonId", "grammarTopicId", "listeningId", "readingId", "filmId", "assessmentId"]),
  parentId: id,
});

const full = { audio: true, questions: { orderBy: { order: "asc" }, include: { answers: { orderBy: { order: "asc" } } } } } satisfies Prisma.ExerciseInclude;

export async function listExercises(parent: ExerciseParent, parentId: string) {
  if (parent !== "assessmentId") return db.exercise.findMany({ where: { [parent]: parentId }, include: full, orderBy: [{ purpose: "asc" }, { order: "asc" }] });
  const links = await db.assessmentExercise.findMany({ where: { assessmentId: parentId }, orderBy: { order: "asc" }, include: { exercise: { include: full } } });
  return links.map((l) => l.exercise);
}
export type AdminExercise = Awaited<ReturnType<typeof listExercises>>[number];

async function check(input: ExerciseInput, hasParentAudio: boolean) {
  const problem = exerciseProblem({ ...input, hasAudio: Boolean(input.audioId) || hasParentAudio });
  if (problem) throw badRequest(problem);
  if (input.audioId && !(await db.audioFile.findUnique({ where: { id: input.audioId } }))) throw badRequest("აუდიო ვერ მოიძებნა. ატვირთე თავიდან.");
}

const questionData = ({ answers, ...q }: ExerciseInput["questions"][number], order: number) => ({
  prompt: q.prompt, promptKa: q.promptKa, emoji: q.emoji, imageUrl: q.imageUrl, explanationKa: q.explanationKa, minWords: q.minWords, order,
  answers: { create: answers.map((a, i) => ({ ...a, order: i })) },
});

const exerciseData = ({ type, skill, purpose, instructionKa, passage, points, audioId }: ExerciseInput) => ({ type, skill, purpose, instructionKa, passage, points, audioId });

export async function createExercise(actor: CurrentUser, { parent, parentId, ...input }: z.infer<typeof createExerciseInput>) {
  const owner = {
    lessonId: () => db.lesson.findUnique({ where: { id: parentId } }),
    grammarTopicId: () => db.grammarTopic.findUnique({ where: { id: parentId } }),
    listeningId: () => db.listeningItem.findUnique({ where: { id: parentId } }),
    readingId: () => db.readingText.findUnique({ where: { id: parentId } }),
    filmId: () => db.filmClip.findUnique({ where: { id: parentId } }),
    assessmentId: () => db.assessment.findUnique({ where: { id: parentId } }),
  };
  const row = await owner[parent]();
  if (!row) throw notFound();
  await check(input, parent === "listeningId" && "audioId" in row && Boolean(row.audioId));

  const order = parent === "assessmentId" ? await db.assessmentExercise.count({ where: { assessmentId: parentId } }) : ((await db.exercise.aggregate({ where: { [parent]: parentId }, _max: { order: true } }))._max.order ?? -1) + 1;
  const exercise = await db.exercise.create({
    data: {
      ...exerciseData(input),
      order,
      ...(parent === "assessmentId" ? { assessments: { create: { assessmentId: parentId, order } } } : { [parent]: parentId }),
      questions: { create: input.questions.map(questionData) },
    },
  });
  await audit(actor.id, "create", "exercises", exercise.id, { parent, parentId });
  return { id: exercise.id };
}

/** Questions keep their ids, so learners' saved mistakes stay attached to them. */
export async function updateExercise(actor: CurrentUser, exerciseId: string, input: ExerciseInput) {
  const current = await db.exercise.findFirst({ where: { id: exerciseId, ownerId: null }, include: { questions: { select: { id: true, answers: true } }, listening: { select: { audioId: true } } } });
  if (!current) throw notFound("სავარჯიშო ვერ მოიძებნა");
  await check(input, Boolean(current.listening?.audioId));
  const existing = new Map(current.questions.map((q) => [q.id, q.answers]));
  const kept = input.questions.flatMap((q) => (q.id && existing.has(q.id) ? [q.id] : []));

  await db.$transaction(async (tx) => {
    await tx.exercise.update({ where: { id: exerciseId }, data: exerciseData(input) });
    await tx.question.deleteMany({ where: { exerciseId, id: { notIn: kept } } });
    for (const [order, q] of input.questions.entries()) {
      const data = questionData(q, order);
      const answers = q.id ? existing.get(q.id) : undefined;
      if (!answers) {
        await tx.question.create({ data: { ...data, exerciseId } });
        continue;
      }
      // Unchanged answers keep their ids too: past attempts refer to them.
      const same = q.answers.map((a) => answers.find((old) => old.text === a.text)?.id);
      await tx.question.update({
        where: { id: q.id },
        data: {
          ...data,
          answers: {
            deleteMany: { id: { notIn: same.filter((s) => s !== undefined) } },
            update: q.answers.flatMap((a, i) => (same[i] ? [{ where: { id: same[i] }, data: { isCorrect: a.isCorrect, order: i } }] : [])),
            create: q.answers.flatMap((a, i) => (same[i] ? [] : [{ ...a, order: i }])),
          },
        },
      });
    }
  });
  await audit(actor.id, "update", "exercises", exerciseId);
  return { id: exerciseId };
}

export async function deleteExercise(actor: CurrentUser, exerciseId: string) {
  const exercise = await db.exercise.findFirst({
    where: { id: exerciseId, ownerId: null },
    include: { lesson: true, grammarTopic: true, listening: true, reading: true, film: true, assessments: { include: { assessment: true } } },
  });
  if (!exercise) throw notFound("სავარჯიშო ვერ მოიძებნა");
  const parents = [
    [exercise.lesson, { lessonId: exercise.lessonId }],
    [exercise.grammarTopic, { grammarTopicId: exercise.grammarTopicId }],
    [exercise.listening, { listeningId: exercise.listeningId }],
    [exercise.reading, { readingId: exercise.readingId }],
    [exercise.film, { filmId: exercise.filmId }],
  ] as const;
  for (const [parent, where] of parents) {
    if (parent?.isPublished && (await db.exercise.count({ where })) === 1) throw conflict("ეს ბოლო სავარჯიშოა. ჯერ მოხსენი მასალა გამოქვეყნებიდან.");
  }
  for (const { assessment } of exercise.assessments) {
    if (assessment.isPublished && (await db.assessmentExercise.count({ where: { assessmentId: assessment.id } })) === 1) throw conflict(`ეს ბოლო სავარჯიშოა ტესტში „${assessment.titleKa}“. ჯერ მოხსენი ის გამოქვეყნებიდან.`);
  }
  await db.exercise.delete({ where: { id: exerciseId } });
  await audit(actor.id, "delete", "exercises", exerciseId);
}

export const reorderInput = z.object({ parent: createExerciseInput.shape.parent, parentId: id, ids: z.array(id).max(200) });

export async function reorderExercises(actor: CurrentUser, { parent, parentId, ids }: z.infer<typeof reorderInput>) {
  await db.$transaction(
    ids.map((exerciseId, order) =>
      parent === "assessmentId"
        ? db.assessmentExercise.updateMany({ where: { assessmentId: parentId, exerciseId }, data: { order } })
        : db.exercise.updateMany({ where: { id: exerciseId, [parent]: parentId }, data: { order } }),
    ),
  );
  await audit(actor.id, "reorder", "exercises", parentId);
}
