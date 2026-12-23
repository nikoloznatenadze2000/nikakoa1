CREATE TYPE "LearningGoal" AS ENUM ('EXAM', 'WORK', 'TRAVEL', 'PERSONAL');
ALTER TABLE "UserProfile" ADD COLUMN "goal" "LearningGoal";
