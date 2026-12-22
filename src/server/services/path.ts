import "server-only";
import { cache } from "react";
import type { Skill } from "@/generated/prisma/enums";
import { PLANS } from "@/lib/plans";
import { computeUnlocks } from "@/lib/unlock";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";

export type LessonState = "completed" | "open" | "locked" | "soon";

/** The whole curriculum with this learner's progress and locks applied. */
export const getLearningPath = cache(async (user: CurrentUser) => {
  const [course, progress, passed] = await Promise.all([
    db.course.findFirst({
      where: { isPublished: true, sourceCode: user.profile.nativeLanguage },
      orderBy: { createdAt: "asc" },
      include: {
        levels: {
          orderBy: { order: "asc" },
          include: {
            assessments: { where: { kind: "LEVEL_EXAM", isPublished: true, unitId: null }, take: 1 },
            units: {
              orderBy: { order: "asc" },
              include: {
                assessments: { where: { kind: "UNIT_EXAM", isPublished: true }, take: 1 },
                lessons: { orderBy: { order: "asc" } },
              },
            },
          },
        },
      },
    }),
    db.userProgress.findMany({ where: { userId: user.id } }),
    db.testResult.findMany({ where: { userId: user.id, passed: true, assessmentId: { not: null } }, select: { assessmentId: true } }),
  ]);
  if (!course) return null;

  const byLesson = new Map(progress.map((p) => [p.lessonId, p]));
  const passedExams = new Set(passed.map((p) => p.assessmentId));
  const isDone = (id: string) => byLesson.get(id)?.status === "COMPLETED";

  const unlocks = computeUnlocks(
    course.levels.map((level) => ({
      cefr: level.cefr,
      examPassed: level.assessments.some((a) => passedExams.has(a.id)),
      units: level.units.map((unit) => ({
        id: unit.id,
        lessons: unit.lessons.filter((l) => l.isPublished).map((l) => ({ id: l.id, completed: isDone(l.id) })),
        hasExam: unit.assessments.length > 0,
        examPassed: unit.assessments.some((a) => passedExams.has(a.id)),
      })),
    })),
    user.profile.currentLevel,
    PLANS[user.tier].levels,
  );

  const levels = course.levels.map((level) => {
    const units = level.units.map((unit) => ({
      id: unit.id,
      order: unit.order,
      titleEn: unit.titleEn,
      titleKa: unit.titleKa,
      descriptionKa: unit.descriptionKa,
      unlocked: unlocks.units.has(unit.id),
      exam: unit.assessments[0]
        ? { id: unit.assessments[0].id, passed: passedExams.has(unit.assessments[0].id), unlocked: unlocks.unitExams.has(unit.id) }
        : null,
      lessons: unit.lessons.map((lesson) => {
        const state: LessonState = !lesson.isPublished
          ? "soon"
          : isDone(lesson.id)
            ? "completed"
            : unlocks.lessons.has(lesson.id)
              ? "open"
              : "locked";
        return {
          id: lesson.id,
          order: lesson.order,
          titleEn: lesson.titleEn,
          titleKa: lesson.titleKa,
          objectiveKa: lesson.objectiveKa,
          focus: lesson.focus,
          minutes: lesson.minutes,
          bestScore: byLesson.get(lesson.id)?.bestScore ?? null,
          state,
        };
      }),
    }));
    const published = units.flatMap((u) => u.lessons).filter((l) => l.state !== "soon");
    return {
      id: level.id,
      cefr: level.cefr,
      titleKa: level.titleKa,
      descriptionKa: level.descriptionKa,
      needsPremium: !PLANS[user.tier].levels.includes(level.cefr),
      exam: level.assessments[0]
        ? { id: level.assessments[0].id, passed: passedExams.has(level.assessments[0].id), unlocked: unlocks.levelExams.has(level.cefr) }
        : null,
      total: published.length,
      done: published.filter((l) => l.state === "completed").length,
      units,
    };
  });
  return { titleKa: course.titleKa, levels };
});

export type LearningPath = NonNullable<Awaited<ReturnType<typeof getLearningPath>>>;
export type PathLesson = LearningPath["levels"][number]["units"][number]["lessons"][number];

export function findLesson(path: LearningPath | null, lessonId: string) {
  for (const level of path?.levels ?? []) {
    for (const unit of level.units) {
      const lesson = unit.lessons.find((l) => l.id === lessonId);
      if (lesson) return { lesson, unit, level };
    }
  }
  return null;
}

/** The next thing to do: the first open lesson from the learner's level upward, or an exam that is ready. */
export function nextStep(path: LearningPath | null, currentLevel: string) {
  if (!path) return null;
  const from = Math.max(0, path.levels.findIndex((l) => l.cefr === currentLevel));
  for (const level of [...path.levels.slice(from), ...path.levels.slice(0, from).reverse()]) {
    for (const unit of level.units) {
      const lesson = unit.lessons.find((l) => l.state === "open");
      if (lesson) return { type: "lesson" as const, href: `/learn/lesson/${lesson.id}`, titleKa: lesson.titleKa, titleEn: lesson.titleEn, detailKa: lesson.objectiveKa, unit, level, lesson };
      if (unit.exam && unit.exam.unlocked && !unit.exam.passed) {
        return { type: "exam" as const, href: `/tests/${unit.exam.id}`, titleKa: `თავის გამოცდა: ${unit.titleKa}`, titleEn: unit.titleEn, detailKa: "ჩააბარე გამოცდა და გახსენი შემდეგი თავი.", unit, level, lesson: null };
      }
    }
    if (level.exam?.unlocked && !level.exam.passed) {
      return { type: "exam" as const, href: `/tests/${level.exam.id}`, titleKa: `${level.cefr} დონის გამოცდა`, titleEn: "", detailKa: "დაადასტურე დონე და გადადი შემდეგზე.", unit: null, level, lesson: null };
    }
  }
  return null;
}

/** Lessons worth doing for the given weak skills: unfinished first, then the lowest scores. */
export function recommendLessons(path: LearningPath | null, weak: Skill[], take = 3): PathLesson[] {
  const reachable = (path?.levels ?? [])
    .flatMap((l) => l.units.flatMap((u) => u.lessons))
    .filter((l) => l.state === "open" || l.state === "completed");
  const rank = (l: PathLesson) =>
    (weak.includes(l.focus) ? weak.indexOf(l.focus) * 10 : 100) + (l.state === "open" ? 0 : 5) + (l.bestScore ?? 0) / 100;
  return reachable
    .filter((l) => l.state === "open" || weak.includes(l.focus))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, take);
}
