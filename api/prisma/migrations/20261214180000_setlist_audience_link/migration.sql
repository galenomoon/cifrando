-- AlterTable
ALTER TABLE "Setlist" ADD COLUMN     "audienceToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Setlist_audienceToken_key" ON "Setlist"("audienceToken");

