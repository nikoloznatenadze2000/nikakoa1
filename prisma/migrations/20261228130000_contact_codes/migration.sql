-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "phone" TEXT,
ALTER COLUMN "email" DROP NOT NULL;

-- CreateTable
CREATE TABLE "ContactCode" (
    "id" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "tries" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT,
    "signUp" JSONB,

    CONSTRAINT "ContactCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContactCode_userId_idx" ON "ContactCode"("userId");

-- CreateIndex
CREATE INDEX "ContactCode_expiresAt_idx" ON "ContactCode"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- AddForeignKey
ALTER TABLE "ContactCode" ADD CONSTRAINT "ContactCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

