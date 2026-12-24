CREATE TABLE "ExamMock" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paper" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "answers" JSONB,
    "essay" TEXT NOT NULL DEFAULT '',
    "score" INTEGER,

    CONSTRAINT "ExamMock_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ExamMock_userId_paper_idx" ON "ExamMock"("userId", "paper");
ALTER TABLE "ExamMock" ADD CONSTRAINT "ExamMock_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
