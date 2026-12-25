-- AlterTable
ALTER TABLE "UserProfile" ADD COLUMN "talksPerDay" INTEGER;

-- The owner's own account on the live site. Other databases have no such row.
UPDATE "UserProfile" SET "talksPerDay" = 10 WHERE "userId" = 'cmy0eij0q000001ir2nu4dc1w';
