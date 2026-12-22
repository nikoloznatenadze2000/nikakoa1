import type { Cefr } from "@/generated/prisma/enums";
import { CEFR_ORDER } from "./labels";

export interface UnitState {
  id: string;
  /** Published lessons in order, true when completed. */
  lessons: { id: string; completed: boolean }[];
  hasExam: boolean;
  examPassed: boolean;
}

export interface LevelState {
  cefr: Cefr;
  units: UnitState[];
  examPassed: boolean;
}

export interface Unlocks {
  units: Set<string>;
  lessons: Set<string>;
  unitExams: Set<string>;
  levelExams: Set<Cefr>;
}

const unitDone = (unit: UnitState) =>
  unit.lessons.length > 0 && unit.lessons.every((l) => l.completed) && (!unit.hasExam || unit.examPassed);

/**
 * A level opens when it is at or below the learner's level, or the level before it was passed.
 * Inside a level, a unit needs the previous unit finished, and a lesson needs the previous lesson finished.
 */
export function computeUnlocks(levels: LevelState[], currentLevel: Cefr, allowedLevels: Cefr[]): Unlocks {
  const result: Unlocks = { units: new Set(), lessons: new Set(), unitExams: new Set(), levelExams: new Set() };
  let previousPassed = false;
  for (const level of levels) {
    const reached = CEFR_ORDER.indexOf(level.cefr) <= CEFR_ORDER.indexOf(currentLevel) || previousPassed;
    previousPassed = level.examPassed;
    if (!reached || !allowedLevels.includes(level.cefr)) continue;

    let open = true;
    for (const unit of level.units) {
      if (!open) break;
      result.units.add(unit.id);
      let lessonOpen = true;
      for (const lesson of unit.lessons) {
        if (lessonOpen || lesson.completed) result.lessons.add(lesson.id);
        lessonOpen = lesson.completed;
      }
      if (unit.lessons.length > 0 && unit.lessons.every((l) => l.completed)) result.unitExams.add(unit.id);
      open = unitDone(unit);
    }
    const playable = level.units.filter((u) => u.lessons.length > 0);
    if (playable.length > 0 && playable.every(unitDone)) result.levelExams.add(level.cefr);
  }
  return result;
}
