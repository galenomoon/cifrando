-- AlterTable
ALTER TABLE "Cifra" ADD COLUMN "slug" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Cifra_userId_slug_key" ON "Cifra"("userId", "slug");
