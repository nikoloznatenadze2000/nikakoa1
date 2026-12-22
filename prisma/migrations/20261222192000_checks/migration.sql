-- Invariants Prisma's schema language cannot express.
ALTER TABLE "UserProfile"
  ADD CONSTRAINT "UserProfile_counters_check" CHECK ("xp" >= 0 AND "streak" >= 0 AND "longestStreak" >= "streak"),
  ADD CONSTRAINT "UserProfile_goals_check" CHECK ("dailyGoalXp" BETWEEN 10 AND 1000 AND "weeklyGoalDays" BETWEEN 1 AND 7);
ALTER TABLE "UserProgress" ADD CONSTRAINT "UserProgress_score_check" CHECK ("bestScore" BETWEEN 0 AND 100);
ALTER TABLE "ExerciseAttempt" ADD CONSTRAINT "ExerciseAttempt_score_check" CHECK ("score" BETWEEN 0 AND 100 AND "points" >= 0);
ALTER TABLE "LearningSession" ADD CONSTRAINT "LearningSession_score_check" CHECK ("score" IS NULL OR "score" BETWEEN 0 AND 100);
ALTER TABLE "TestResult" ADD CONSTRAINT "TestResult_score_check" CHECK ("score" BETWEEN 0 AND 100 AND "correct" BETWEEN 0 AND "total");
ALTER TABLE "WritingSubmission" ADD CONSTRAINT "WritingSubmission_score_check" CHECK ("score" IS NULL OR "score" BETWEEN 0 AND 100);
ALTER TABLE "Assessment" ADD CONSTRAINT "Assessment_pass_check" CHECK ("passScore" BETWEEN 1 AND 100 AND "minutes" > 0);
ALTER TABLE "UserVocabulary" ADD CONSTRAINT "UserVocabulary_srs_check" CHECK ("ease" >= 1.3 AND "intervalDays" >= 0);
-- An exercise belongs to at most one parent (none when it only lives inside assessments).
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_single_parent_check"
  CHECK (num_nonnulls("lessonId", "grammarTopicId", "listeningId", "readingId", "ownerId") <= 1);
