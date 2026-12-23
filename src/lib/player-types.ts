import type { ExerciseType, SessionKind, SessionMode, Skill, Accent } from "@/generated/prisma/enums";

export interface PlayerQuestion {
  id: string;
  prompt: string;
  promptKa: string | null;
  emoji: string | null;
  imageUrl: string | null;
  minWords: number | null;
  /** Present when the learner picks from a list. */
  options: { id: string; text: string }[] | null;
  /** Present when the learner builds a sentence from tiles. */
  tokens: string[] | null;
}

export interface PlayerExercise {
  id: string;
  type: ExerciseType;
  skill: Skill;
  instructionKa: string;
  passage: string | null;
  points: number;
  audioUrl: string | null;
  questions: PlayerQuestion[];
}

export interface PlayerSession {
  id: string;
  kind: SessionKind;
  mode: SessionMode;
  titleKa: string;
  minutes: number | null;
  accent: Accent;
  /** Hearts at the start of a lesson; null when none are at stake. */
  hearts: number | null;
  exercises: PlayerExercise[];
}

export interface CheckedAnswer {
  questionId: string;
  isCorrect: boolean;
  skipped: boolean;
  score: number;
  points: number;
  correctAnswer: string;
  feedbackKa: string;
  /** Hearts left, sent only when this answer cost one. */
  hearts?: number;
  /** A mistake that cost no heart, because the word was new to the learner. */
  spared?: boolean;
}
