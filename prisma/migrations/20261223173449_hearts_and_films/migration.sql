-- AlterEnum
ALTER TYPE "SessionKind" ADD VALUE 'FILM';

-- AlterTable
ALTER TABLE "Exercise" ADD COLUMN     "filmId" TEXT;

-- AlterTable
ALTER TABLE "UserProfile" ADD COLUMN     "hearts" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "heartsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "FilmClip" (
    "id" TEXT NOT NULL,
    "cefr" "Cefr" NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "titleEn" TEXT NOT NULL,
    "titleKa" TEXT NOT NULL,
    "film" TEXT NOT NULL,
    "aboutKa" TEXT NOT NULL DEFAULT '',
    "videoUrl" TEXT NOT NULL,
    "posterUrl" TEXT NOT NULL DEFAULT '',
    "subtitles" TEXT NOT NULL,
    "credit" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL DEFAULT '',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "FilmClip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FilmClip_cefr_order_idx" ON "FilmClip"("cefr", "order");

-- CreateIndex
CREATE INDEX "Exercise_filmId_idx" ON "Exercise"("filmId");

-- AddForeignKey
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_filmId_fkey" FOREIGN KEY ("filmId") REFERENCES "FilmClip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
