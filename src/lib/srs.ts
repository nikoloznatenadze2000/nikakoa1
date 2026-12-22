/** Spaced repetition: SM-2 with a four-button scale. */
export type ReviewGrade = "again" | "hard" | "good" | "easy";

export interface SrsState {
  ease: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
}

export interface SrsResult extends SrsState {
  dueAt: Date;
  status: "LEARNING" | "LEARNED";
}

export const MIN_EASE = 1.3;
/** A word counts as learned once it survives a three-week gap. */
export const LEARNED_INTERVAL = 21;
const AGAIN_MINUTES = 10;
const EASE_DELTA: Record<ReviewGrade, number> = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 };

export function review(state: SrsState, grade: ReviewGrade, now = new Date()): SrsResult {
  const ease = Math.max(MIN_EASE, Number((state.ease + EASE_DELTA[grade]).toFixed(2)));

  if (grade === "again") {
    return {
      ease,
      intervalDays: 0,
      repetitions: 0,
      lapses: state.lapses + (state.repetitions > 0 ? 1 : 0),
      dueAt: new Date(now.getTime() + AGAIN_MINUTES * 60_000),
      status: "LEARNING",
    };
  }

  const intervalDays = nextInterval(state, grade, ease);
  return {
    ease,
    intervalDays,
    repetitions: state.repetitions + 1,
    lapses: state.lapses,
    dueAt: new Date(now.getTime() + intervalDays * 86_400_000),
    status: intervalDays >= LEARNED_INTERVAL ? "LEARNED" : "LEARNING",
  };
}

function nextInterval(state: SrsState, grade: Exclude<ReviewGrade, "again">, ease: number): number {
  if (state.repetitions === 0) return grade === "easy" ? 3 : 1;
  if (state.repetitions === 1) return { hard: 3, good: 6, easy: 8 }[grade];
  const factor = grade === "hard" ? 1.2 : grade === "good" ? ease : ease * 1.3;
  return Math.min(365, Math.max(state.intervalDays + 1, Math.round(state.intervalDays * factor)));
}
