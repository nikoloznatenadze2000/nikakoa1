export const WRITING_CRITERIA = ["grammar", "vocabulary", "structure", "spelling", "clarity", "naturalness"] as const;
export type WritingCriterion = (typeof WRITING_CRITERIA)[number];

export const WRITING_CRITERIA_KA: Record<WritingCriterion, string> = {
  grammar: "გრამატიკა",
  vocabulary: "ლექსიკა",
  structure: "წინადადების აგებულება",
  spelling: "მართლწერა",
  clarity: "სიცხადე",
  naturalness: "ბუნებრიობა",
};

export interface WritingFeedback {
  scores: Record<WritingCriterion, number>;
  corrected: string;
  improved: string;
  summaryKa: string;
  levelKa: string;
  errors: { original: string; corrected: string; explanationKa: string }[];
  tipsKa: string[];
}
