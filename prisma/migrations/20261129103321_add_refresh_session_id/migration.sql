-- AlterTable
ALTER TABLE "RefreshToken" ADD COLUMN     "sessionId" UUID;

-- CreateIndex
CREATE INDEX "RefreshToken_sessionId_idx" ON "RefreshToken"("sessionId");
