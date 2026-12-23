import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { BUILT, DICTIONARY, SKILL_TESTS, listeningClip, wordClips } from "../content";
import type { Clip } from "../content/audio";
import { LESSON_FOCUS, buildFilm, buildGrammar, buildListening, buildReading, type AssessmentSeed, type ExerciseSeed } from "../content/build";
import { FILMS } from "../content/films";
import { GRAMMAR } from "../content/grammar";
import { LISTENING } from "../content/listening";
import { ACHIEVEMENTS, CATEGORIES, CHALLENGES, LEVELS } from "../content/meta";
import { OUTLINE } from "../content/outline";
import { READINGS } from "../content/readings";
import { WRITING } from "../content/writing";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import type { AssessmentKind } from "../src/generated/prisma/enums";

// Adds whatever is missing and leaves existing rows alone, so edits made in the admin panel survive.

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const SEED_DIR = path.resolve(process.env.STORAGE_DIR ?? "./storage/audio", "seed");
const indexFile = path.join(SEED_DIR, "index.json");
const recordings: Record<string, { bytes: number; ms: number }> = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")) : {};
const storage = process.env.STORAGE_DRIVER === "s3" ? "S3" : "LOCAL";
const audioIds = new Map<string, string>();
const silent = new Set<string>();

async function audioId(clip: Clip | undefined, title: string): Promise<string | null> {
  if (!clip) return null;
  const known = audioIds.get(clip.key);
  if (known) return known;
  const file = recordings[clip.key];
  if (!file) {
    silent.add(clip.key);
    return null;
  }
  const row = await db.audioFile.upsert({
    where: { key: clip.key },
    update: {},
    create: { key: clip.key, storage, source: "TTS", title, mimeType: "audio/mpeg", sizeBytes: file.bytes, durationMs: file.ms, accent: clip.accent, voice: clip.lines[0]!.voice },
  });
  audioIds.set(clip.key, row.id);
  return row.id;
}

type Parent = Pick<Prisma.ExerciseUncheckedCreateInput, "lessonId" | "grammarTopicId" | "listeningId" | "readingId" | "filmId">;

async function exerciseData(e: ExerciseSeed, order = 0) {
  return {
    order,
    type: e.type,
    skill: e.skill,
    purpose: e.purpose,
    instructionKa: e.instructionKa,
    passage: e.passage,
    points: e.points,
    audioId: await audioId(e.audio, e.questions[0]!.right[0]!),
    questions: {
      create: e.questions.map((q, i) => ({
        order: i,
        prompt: q.prompt,
        promptKa: q.promptKa,
        emoji: q.emoji || null,
        explanationKa: q.why ?? "",
        minWords: q.minWords,
        answers: { create: [...q.right.map((text) => ({ text, isCorrect: true })), ...(q.wrong ?? []).map((text) => ({ text, isCorrect: false }))].map((a, n) => ({ ...a, order: n })) },
      })),
    },
  } satisfies Prisma.ExerciseUncheckedCreateInput;
}

async function exerciseList(exercises: ExerciseSeed[]) {
  const list: Awaited<ReturnType<typeof exerciseData>>[] = [];
  for (const [i, e] of exercises.entries()) list.push(await exerciseData(e, i));
  return list;
}

async function createExercise(e: ExerciseSeed, order: number, parent: Parent = {}): Promise<string> {
  return (await db.exercise.create({ data: { ...parent, ...(await exerciseData(e, order)) } })).id;
}

async function createAssessment(a: Omit<AssessmentSeed, "exercises">, exerciseIds: string[], parent: { unitId?: string; levelId?: string } = {}) {
  await db.assessment.create({
    data: { kind: a.kind, titleKa: a.titleKa, descriptionKa: a.descriptionKa, minutes: a.minutes, ...parent, exercises: { create: exerciseIds.map((exerciseId, order) => ({ exerciseId, order })) } },
  });
}

async function createExercises(exercises: ExerciseSeed[], parent: Parent = {}) {
  const ids: string[] = [];
  for (const [i, e] of exercises.entries()) ids.push(await createExercise(e, i, parent));
  return ids;
}

const words = new Map<string, string>();

async function seedDictionary() {
  for (const [order, [slug, titleEn, titleKa, emoji]] of CATEGORIES.entries()) {
    await db.vocabularyCategory.upsert({ where: { slug }, update: {}, create: { slug, titleEn, titleKa, emoji, order } });
  }
  const categories = new Map((await db.vocabularyCategory.findMany()).map((c) => [c.slug, c.id]));
  for (const row of await db.vocabulary.findMany({ where: { ownerId: null }, select: { id: true, word: true } })) words.set(row.word, row.id);
  for (const { category, cefr, word: w } of DICTIONARY) {
    if (words.has(w[0])) continue;
    const clips = wordClips(w);
    const row = await db.vocabulary.create({
      data: {
        word: w[0], translationKa: w[1], partOfSpeech: w[2], ipa: w[3], emoji: w[4] || null, definitionEn: w[5], exampleEn: w[6], exampleKa: w[7],
        synonyms: w[8] ?? [], antonyms: w[9] ?? [], cefr, categoryId: categories.get(category),
        audioUsId: await audioId(clips.us, w[0]), audioGbId: await audioId(clips.gb, w[0]),
      },
    });
    words.set(w[0], row.id);
  }
}

const wordLinks = (list: string[]) => ({ create: list.flatMap((w) => (words.has(w) ? [{ vocabularyId: words.get(w)! }] : [])) });

async function seedCourse() {
  for (const [code, name, nativeName] of [["en", "English", "English"], ["ka", "Georgian", "ქართული"]] as const) {
    await db.language.upsert({ where: { code }, update: {}, create: { code, name, nativeName } });
  }
  const course = await db.course.upsert({
    where: { slug: "english-for-georgians" },
    update: {},
    create: { slug: "english-for-georgians", title: "English for Georgian speakers", titleKa: "ინგლისური ენა", descriptionKa: "სრული კურსი A1-დან C2-მდე ქართული ახსნებით.", targetCode: "en", sourceCode: "ka", isPublished: true },
  });

  for (const [order, { cefr, ka, about }] of LEVELS.entries()) {
    const built = BUILT.find((l) => l.cefr === cefr);
    const outline = built?.units.map((u) => u.unit) ?? OUTLINE[cefr as keyof typeof OUTLINE];
    const level = await db.level.upsert({
      where: { courseId_cefr: { courseId: course.id, cefr } },
      update: {},
      create: {
        courseId: course.id, cefr, order, titleKa: ka, descriptionKa: about,
        units: {
          create: outline.map((unit, unitOrder) => ({
            order: unitOrder, titleEn: unit.en, titleKa: unit.ka, descriptionKa: unit.about,
            lessons: { create: unit.lessons.map(([titleEn, titleKa, objectiveKa], i) => ({ order: i, titleEn, titleKa, objectiveKa, focus: LESSON_FOCUS[i]!, isPublished: false })) },
          })),
        },
      },
    });
    if (built) await fillLevel(level.id, built);
  }
}

/**
 * Puts exercises into lessons that have none, and publishes them. Lessons an editor has worked on, renamed or
 * removed are left alone. Each lesson is written in one step and exams come first, so a run that stops halfway can be repeated.
 */
async function fillLevel(levelId: string, built: (typeof BUILT)[number]) {
  const units = await db.unit.findMany({
    where: { levelId },
    include: { lessons: { where: { isPublished: false, exercises: { none: {} } } }, _count: { select: { assessments: true } } },
  });
  const work = built.units.flatMap(({ unit, lessons, exam }) => {
    const row = units.find((u) => u.titleEn === unit.en);
    const empty = unit.lessons.flatMap(([titleEn], i) => row?.lessons.filter((l) => l.titleEn === titleEn).map((l) => ({ id: l.id, i })) ?? []);
    return row && empty.length > 0 ? [{ row, unit, lessons, exam, empty }] : [];
  });
  if (work.length === 0) return;

  if ((await db.assessment.count({ where: { levelId, kind: "LEVEL_EXAM" } })) === 0) {
    await createAssessment(built.exam, await createExercises(built.exam.exercises), { levelId });
  }
  for (const { row, unit, lessons, exam, empty } of work) {
    if (row._count.assessments === 0) await createAssessment(exam, await createExercises(exam.exercises), { unitId: row.id });
    for (const { id, i } of empty) {
      const vocabulary = i === 0 ? unit.words.flatMap(([w]) => (words.has(w) ? [{ vocabularyId: words.get(w)! }] : [])) : [];
      await db.lesson.update({
        where: { id },
        data: { isPublished: true, minutes: i === 4 ? 12 : 8, exercises: { create: await exerciseList(lessons[i]!) }, vocabulary: { createMany: { data: vocabulary, skipDuplicates: true } } },
      });
    }
    if (built) await fillLevel(level.id, built);
  }
}

/**
 * Writes the exercises of lessons that so far have only a title, and publishes them. A site that was
 * seeded before a level was written gets its lessons this way. Exams come first and each lesson is
 * one write, so an interrupted run picks up where it stopped.
 */
async function fillLevel(levelId: string, built: (typeof BUILT)[number]) {
  const empty = await db.lesson.findMany({ where: { unit: { levelId }, isPublished: false, exercises: { none: {} } }, include: { unit: { select: { titleEn: true } } } });
  if (empty.length === 0) return;

  if (!(await db.assessment.findFirst({ where: { levelId, unitId: null, kind: "LEVEL_EXAM" } }))) {
    await createAssessment(built.exam, await createExercises(built.exam.exercises), { levelId });
  }
  for (const { unit, lessons, exam } of built.units) {
    const waiting = empty.filter((l) => l.unit.titleEn === unit.en);
    if (waiting.length === 0) continue;
    const unitId = waiting[0]!.unitId;
    if (!(await db.assessment.findFirst({ where: { unitId, kind: "UNIT_EXAM" } }))) await createAssessment(exam, await createExercises(exam.exercises), { unitId });

    for (const [i, [titleEn]] of unit.lessons.entries()) {
      const lesson = waiting.find((l) => l.titleEn === titleEn);
      if (!lesson) continue;
      const exercises = [];
      for (const [order, e] of lessons[i]!.entries()) exercises.push(await exerciseData(e, order));
      await db.lesson.update({
        where: { id: lesson.id },
        data: { isPublished: true, minutes: i === 4 ? 12 : 8, exercises: { create: exercises }, vocabulary: i === 0 ? wordLinks(unit.words.map((w) => w[0])) : undefined },
      });
    }
  }
}

async function seedLibrary() {
  for (const [order, topic] of GRAMMAR.entries()) {
    if (await db.grammarTopic.findUnique({ where: { slug: topic.slug } })) continue;
    const row = await db.grammarTopic.create({
      data: {
        slug: topic.slug, titleEn: topic.en, titleKa: topic.ka, cefr: topic.cefr, order, summaryKa: topic.summary, explanationKa: topic.explanation, isPremium: topic.premium ?? false,
        examples: { create: topic.examples.map(([en, ka], i) => ({ order: i, en, ka })) },
        mistakes: { create: topic.mistakes.map(([wrong, right, whyKa], i) => ({ order: i, wrong, right, whyKa })) },
      },
    });
    await createExercises(buildGrammar(topic), { grammarTopicId: row.id });
  }

  for (const [order, item] of LISTENING.entries()) {
    if (await db.listeningItem.findFirst({ where: { titleEn: item.en }, select: { id: true } })) continue;
    const row = await db.listeningItem.create({
      data: {
        kind: item.kind, cefr: item.cefr, accent: item.accent, order, titleEn: item.en, titleKa: item.ka, transcript: item.transcript, transcriptKa: item.transcriptKa,
        isPremium: item.premium ?? false, audioId: await audioId(listeningClip(item), item.en), vocabulary: wordLinks(item.words),
      },
    });
    await createExercise(buildListening(item), 0, { listeningId: row.id });
  }

  for (const [order, item] of READINGS.entries()) {
    if (await db.readingText.findFirst({ where: { titleEn: item.en }, select: { id: true } })) continue;
    const row = await db.readingText.create({
      data: { kind: item.kind, cefr: item.cefr, order, titleEn: item.en, titleKa: item.ka, body: item.body, bodyKa: item.bodyKa, grammarNotesKa: item.grammar, vocabulary: wordLinks(item.words) },
    });
    await createExercise(buildReading(item), 0, { readingId: row.id });
  }

  for (const [order, item] of FILMS.entries()) {
    if (await db.filmClip.findFirst({ where: { titleEn: item.en }, select: { id: true } })) continue;
    const row = await db.filmClip.create({
      data: {
        cefr: item.cefr, order, titleEn: item.en, titleKa: item.ka, film: item.film, aboutKa: item.about, credit: item.credit, sourceUrl: item.source,
        videoUrl: `/films/${item.slug}.mp4`, posterUrl: `/films/${item.slug}.jpg`, subtitles: item.lines.map((l) => l.join(" | ")).join("\n"),
      },
    });
    await createExercise(buildFilm(item), 0, { filmId: row.id });
  }

  const prompts = new Set((await db.writingPrompt.findMany({ select: { promptEn: true } })).map((p) => p.promptEn));
  await db.writingPrompt.createMany({
    data: WRITING.map((w, order) => ({ kind: w.kind, cefr: w.cefr, order, titleKa: w.ka, promptEn: w.prompt, promptKa: w.promptKa, minWords: w.min, maxWords: w.max })).filter((w) => !prompts.has(w.promptEn)),
  });
}

async function seedSkillTests() {
  const known = new Set((await db.assessment.findMany({ where: { unitId: null, levelId: null }, select: { titleKa: true } })).map((a) => a.titleKa));
  for (const test of SKILL_TESTS) if (!known.has(test.titleKa)) await createAssessment(test, await createExercises(test.exercises));

  const bands = [
    { name: "A1-A2", cefr: ["A1", "A2"] as const },
    { name: "B1-B2", cefr: ["B1", "B2"] as const },
  ];
  for (const { name, cefr } of bands) {
    const inBand = { cefr: { in: [...cefr] } };
    const ids = async (where: Prisma.ExerciseWhereInput, take: number) =>
      (await db.exercise.findMany({ where, select: { id: true }, take, orderBy: [{ grammarTopic: { order: "asc" } }, { listening: { order: "asc" } }, { reading: { order: "asc" } }, { order: "asc" }] })).map((e) => e.id);
    const tests: [AssessmentKind, string, string, number, string[]][] = [
      ["GRAMMAR", `გრამატიკის ტესტი: ${name}`, "შეკითხვები დონის ყველა გრამატიკული თემიდან.", 12, await grammarSample([...cefr])],
      ["LISTENING", `მოსმენის ტესტი: ${name}`, "ჩანაწერები სხვადასხვა ხმითა და აქცენტით.", 12, await ids({ listening: { ...inBand, isPremium: false } }, 3)],
      ["READING", `კითხვის ტესტი: ${name}`, "ტექსტები და კითხვები მათი შინაარსის გასაგებად.", 15, await ids({ reading: inBand }, 3)],
    ];
    for (const [kind, titleKa, descriptionKa, minutes, exerciseIds] of tests) if (!known.has(titleKa)) await createAssessment({ kind, titleKa, descriptionKa, minutes }, exerciseIds);
  }
}

/** Test questions from every topic of the band in turn, fifteen at most. */
async function grammarSample(cefr: ("A1" | "A2" | "B1" | "B2")[]) {
  const topics = await db.grammarTopic.findMany({ where: { cefr: { in: cefr } }, orderBy: { order: "asc" }, include: { exercises: { where: { purpose: "TEST" }, orderBy: { order: "asc" }, take: 3, select: { id: true } } } });
  const rounds = [0, 1, 2].flatMap((i) => topics.flatMap((t) => (t.exercises[i] ? [t.exercises[i].id] : [])));
  return rounds.slice(0, 15);
}

async function seedMotivation() {
  for (const [order, [code, icon, titleKa, descriptionKa, metric, threshold, xpReward]] of ACHIEVEMENTS.entries()) {
    await db.achievement.upsert({ where: { code }, update: {}, create: { code, icon, titleKa, descriptionKa, metric, threshold, xpReward, order } });
  }
  for (const [order, [code, titleKa, metric, target, period, xpReward]] of CHALLENGES.entries()) {
    await db.challenge.upsert({ where: { code }, update: {}, create: { code, titleKa, metric, target, period, xpReward, order } });
  }
}

async function main() {
  await seedDictionary();
  await seedCourse();
  await seedLibrary();
  await seedSkillTests();
  await seedMotivation();
  const [lessons, exercises, questions, vocabulary, audio] = await Promise.all([db.lesson.count(), db.exercise.count(), db.question.count(), db.vocabulary.count(), db.audioFile.count()]);
  console.log({ lessons, exercises, questions, vocabulary, audio });
  if (silent.size > 0) console.warn(`${silent.size} recordings are missing from ${SEED_DIR}. Generate them with scripts/generate-audio.py, then seed an empty database.`);
}

main().finally(() => db.$disconnect());
