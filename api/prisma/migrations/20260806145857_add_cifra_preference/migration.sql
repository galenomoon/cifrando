-- CreateTable
CREATE TABLE "CifraPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cifraId" TEXT NOT NULL,
    "transposeOffset" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CifraPreference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CifraPreference_userId_cifraId_key" ON "CifraPreference"("userId", "cifraId");

-- AddForeignKey
ALTER TABLE "CifraPreference" ADD CONSTRAINT "CifraPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CifraPreference" ADD CONSTRAINT "CifraPreference_cifraId_fkey" FOREIGN KEY ("cifraId") REFERENCES "Cifra"("id") ON DELETE CASCADE ON UPDATE CASCADE;
