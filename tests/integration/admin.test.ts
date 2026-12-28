import { existsSync, readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { RESOURCES } from "@/lib/admin/resources";
import type { CurrentUser } from "@/server/auth/session";
import { verifyPassword } from "@/server/auth/password";
import { db } from "@/server/db";
import { deleteAudio, uploadAudio } from "@/server/services/admin/audio";
import { createContent, deleteContent, getContent, listContent, refOptions, setPublished, updateContent } from "@/server/services/admin/content";
import { createExercise, deleteExercise, updateExercise, type ExerciseInput } from "@/server/services/admin/exercises";
import { getStats } from "@/server/services/admin/stats";
import { getStudent, listUsers, resetPassword, updateUser } from "@/server/services/admin/users";
import { startSession } from "@/server/services/learning";
import { getLearningPath } from "@/server/services/path";
import { usageToday } from "@/server/services/usage";
import { createLearner, removeLearners } from "../support/learner";

let admin: CurrentUser;
beforeAll(async () => {
  admin = await createLearner({ role: "ADMIN" });
});
afterAll(async () => {
  await db.level.deleteMany({ where: { course: { slug: "test-course" } } });
  await db.course.deleteMany({ where: { slug: "test-course" } });
  await db.vocabulary.deleteMany({ where: { word: { startsWith: "zz-test" } } });
  await removeLearners();
});

const choice = (extra: Partial<ExerciseInput> = {}): ExerciseInput => ({
  type: "MULTIPLE_CHOICE", skill: "GRAMMAR", purpose: "PRACTICE", instructionKa: "აირჩიე", passage: null, points: 10, audioId: null,
  questions: [{ prompt: "I ___ here.", promptKa: null, emoji: null, imageUrl: null, explanationKa: "am", minWords: null, answers: [{ text: "am", isCorrect: true }, { text: "is", isCorrect: false }] }],
  ...extra,
});
const mp3 = () => new File([readFileSync(`storage/audio/${firstKey()}`)], "hello.mp3");
const firstKey = () => Object.keys(JSON.parse(readFileSync("storage/audio/seed/index.json", "utf8")))[0]!;

describe("building a course without touching code", () => {
  it("course, level, unit, lesson, exercise, publish, learn, unpublish, delete", async () => {
    const make = async (slug: keyof typeof RESOURCES, values: object) => (await createContent(admin, RESOURCES[slug], values))!.id;
    const course = await make("courses", { title: "Test", titleKa: "ტესტი", slug: "test-course", targetCode: "en", sourceCode: "ka", descriptionKa: "", isPublished: false });
    const level = await make("levels", { cefr: "A1", titleKa: "დონე", courseId: course, order: "0", descriptionKa: "" });
    const unit = await make("units", { titleKa: "თავი", titleEn: "Unit", levelId: level, order: 0, descriptionKa: "" });
    const values = { titleKa: "გაკვეთილი", titleEn: "Lesson", objectiveKa: "მიზანი", unitId: unit, focus: "GRAMMAR", minutes: 5, order: 0, vocabulary: "Friend, teacher", isPublished: false };
    const lesson = await make("lessons", values);
    expect((await getContent(RESOURCES.lessons, lesson))!.values.vocabulary).toBe("friend, teacher");

    await expect(setPublished(admin, RESOURCES.lessons, lesson, true)).rejects.toMatchObject({ status: 409 });
    const exercise = await createExercise(admin, { ...choice(), parent: "lessonId", parentId: lesson });
    await setPublished(admin, RESOURCES.lessons, lesson, true);
    await expect(deleteExercise(admin, exercise.id)).rejects.toMatchObject({ status: 409 });
    await expect(deleteContent(admin, RESOURCES.units, unit)).rejects.toMatchObject({ status: 409 });

    await updateContent(admin, RESOURCES.lessons, lesson, { ...values, titleKa: "ახალი სახელი", vocabulary: "friend", isPublished: true });
    expect((await getContent(RESOURCES.lessons, lesson))!.values).toMatchObject({ titleKa: "ახალი სახელი", vocabulary: "friend", isPublished: true });
    await expect(updateContent(admin, RESOURCES.lessons, lesson, { ...values, vocabulary: "notaword" })).rejects.toMatchObject({ message: expect.stringContaining("notaword") });
    await expect(updateContent(admin, RESOURCES.lessons, lesson, { ...values, titleKa: "" })).rejects.toMatchObject({ name: "ZodError" });

    await deleteContent(admin, RESOURCES.lessons, lesson);
    expect(await db.exercise.findUnique({ where: { id: exercise.id } })).toBeNull();
    for (const [slug, id] of [["units", unit], ["levels", level], ["courses", course]] as const) await deleteContent(admin, RESOURCES[slug], id);
    expect(await db.auditLog.count({ where: { actorId: admin.id } })).toBeGreaterThan(8);
  });

  it("hiding a lesson removes it from the path straight away", async () => {
    const student = await createLearner();
    const lesson = (await getLearningPath(student))!.levels[0]!.units[9]!.lessons[4]!;
    await setPublished(admin, RESOURCES.lessons, lesson.id, false);
    expect((await getLearningPath(student))!.levels[0]!.units[9]!.lessons[4]!.state).toBe("soon");
    await expect(startSession(student, { kind: "LESSON", refId: lesson.id })).rejects.toMatchObject({ status: 404 });
    await setPublished(admin, RESOURCES.lessons, lesson.id, true);
  });

  it("every resource lists, opens and saves back unchanged", async () => {
    for (const r of Object.values(RESOURCES)) {
      const { rows, total } = await listContent(r, { page: 1 });
      expect(total, r.slug).toBeGreaterThan(0);
      const before = (await getContent(r, rows[0]!.id))!;
      await refOptions(r);
      await updateContent(admin, r, rows[0]!.id, before.values);
      expect((await getContent(r, rows[0]!.id))!.values, r.slug).toEqual(before.values);
    }
  });

  it("finds words and rejects duplicates", async () => {
    const word = { word: "zz-test", translationKa: "სატესტო", partOfSpeech: "", ipa: "", cefr: "A1", categoryId: "", definitionEn: "", exampleEn: "", exampleKa: "", synonyms: "one, two, one", antonyms: "", emoji: "", audioUsId: "", audioGbId: "" };
    const { id } = (await createContent(admin, RESOURCES.vocabulary, word))!;
    expect((await listContent(RESOURCES.vocabulary, { q: "ZZ-TEST", page: 1 })).total).toBe(1);
    expect((await db.vocabulary.findUniqueOrThrow({ where: { id } })).synonyms).toEqual(["one", "two"]);
    await expect(createContent(admin, RESOURCES.vocabulary, word)).rejects.toMatchObject({ status: 409 });
  });
});

describe("exercises", () => {
  it("validates by type and keeps question ids on update", async () => {
    const topic = await db.grammarTopic.findFirstOrThrow();
    const parent = { parent: "grammarTopicId" as const, parentId: topic.id };
    await expect(createExercise(admin, { ...choice({ type: "LISTEN_TYPE" }), ...parent })).rejects.toMatchObject({ status: 400 });
    const { id } = await createExercise(admin, { ...choice(), ...parent });
    const [question] = await db.question.findMany({ where: { exerciseId: id }, include: { answers: true } });
    const edited = choice();
    edited.questions[0] = { ...edited.questions[0]!, id: question!.id, prompt: "I ___ happy.", answers: [{ text: "am", isCorrect: true }, { text: "be", isCorrect: false }] };
    await updateExercise(admin, id, edited);
    const [after] = await db.question.findMany({ where: { exerciseId: id }, include: { answers: { orderBy: { order: "asc" } } } });
    expect(after).toMatchObject({ id: question!.id, prompt: "I ___ happy." });
    expect(after!.answers.map((a) => a.text)).toEqual(["am", "be"]);
    expect(after!.answers[0]!.id).toBe(question!.answers.find((a) => a.isCorrect)!.id);
    await deleteExercise(admin, id);
  });
});

describe("audio", () => {
  it("stores uploads, protects files in use and refuses anything that is not audio", async () => {
    const form = new FormData();
    form.set("file", new File(["<script>alert(1)</script>"], "song.mp3", { type: "audio/mpeg" }));
    await expect(uploadAudio(admin, form)).rejects.toMatchObject({ status: 400 });
    form.set("file", mp3());
    const { id } = await uploadAudio(admin, form);
    const { key } = await db.audioFile.findUniqueOrThrow({ where: { id } });
    expect(existsSync(`storage/audio/${key}`)).toBe(true);
    await deleteAudio(admin, id);
    expect(existsSync(`storage/audio/${key}`)).toBe(false);
    const inUse = await db.audioFile.findFirstOrThrow({ where: { listening: { some: {} } } });
    await expect(deleteAudio(admin, inUse.id)).rejects.toMatchObject({ status: 409 });
  });
});

describe("users", () => {
  it("searches, grants premium, resets a password, disables, and protects the admin's own account", async () => {
    const student = await createLearner();
    expect((await listUsers({ q: student.email!, page: 1 })).rows[0]).toMatchObject({ id: student.id, tier: "FREE" });
    await updateUser(admin, student.id, { premiumMonths: 1 });
    expect((await getStudent(student.id))!.tier).toBe("PREMIUM");
    await updateUser(admin, student.id, { premiumMonths: 0 });
    expect((await getStudent(student.id))!.tier).toBe("FREE");

    // More conversations for one learner, with the messages they need; everyone else keeps the plan.
    const limits = async (id: string) => {
      const profile = await db.userProfile.findUniqueOrThrow({ where: { userId: id } });
      const all = await Promise.all((["aiSession", "aiMessage", "aiFace", "aiReview"] as const).map((key) => usageToday({ id, tier: "FREE", profile }, key)));
      return all.map((u) => u.limit);
    };
    await updateUser(admin, student.id, { talksPerDay: 10 });
    expect(await limits(student.id)).toEqual([10, 100, 20, 3]);
    expect(await limits(admin.id)).toEqual([2, 20, 3, 3]);
    await updateUser(admin, student.id, { talksPerDay: null });
    expect(await limits(student.id)).toEqual([2, 20, 3, 3]);

    await db.authSession.create({ data: { id: `s-${student.id}`, userId: student.id, expiresAt: new Date(Date.now() + 1e6) } });
    const { password } = await resetPassword(admin, student.id);
    const { passwordHash } = await db.user.findUniqueOrThrow({ where: { id: student.id } });
    expect(passwordHash).toMatch(/^\$argon2id\$/);
    expect(await verifyPassword(passwordHash, password)).toBe(true);
    expect(await db.authSession.count({ where: { userId: student.id } })).toBe(0);
    expect(JSON.stringify(await db.auditLog.findMany({ where: { entityId: student.id } }))).not.toContain(password);

    await updateUser(admin, student.id, { isActive: false });
    expect((await listUsers({ q: student.email!, show: "disabled", page: 1 })).total).toBe(1);
    await expect(updateUser(admin, admin.id, { role: "STUDENT" })).rejects.toMatchObject({ status: 400 });
    await expect(updateUser(admin, admin.id, { isActive: false })).rejects.toMatchObject({ status: 400 });
  });

  it("statistics load", async () => {
    const stats = await getStats();
    expect(stats.users).toBeGreaterThan(0);
    expect(stats.days).toHaveLength(28);
  });
});
