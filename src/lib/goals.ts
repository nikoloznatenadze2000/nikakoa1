import type { LearningGoal, ReadingKind } from "@/generated/prisma/enums";

export interface GoalInfo {
  emoji: string;
  titleKa: string;
  /** Slugs of vocabulary topics, most useful first. */
  topics: string[];
  reading: ReadingKind[];
}

export const GOALS: Record<LearningGoal, GoalInfo> = {
  EXAM: { emoji: "🎓", titleKa: "გამოცდა", topics: ["education", "society", "phrasal-verbs", "technology"], reading: ["ARTICLE", "NEWS"] },
  WORK: { emoji: "💼", titleKa: "სამსახური", topics: ["business", "communication", "finance", "technology"], reading: ["BUSINESS", "PROFESSIONAL"] },
  TRAVEL: { emoji: "✈️", titleKa: "მოგზაურობა", topics: ["travel", "city", "food", "shopping"], reading: ["DIALOGUE", "STORY"] },
  PERSONAL: { emoji: "✨", titleKa: "ჩემთვის", topics: ["leisure", "relationships", "people", "idioms"], reading: ["STORY", "ARTICLE"] },
};

export const GOAL_ORDER = Object.keys(GOALS) as LearningGoal[];
