-- AlterTable
ALTER TABLE "SetlistItem" ADD COLUMN     "addedById" TEXT;

-- CreateTable
CREATE TABLE "SetlistMember" (
    "setlistId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "removedAt" TIMESTAMP(3),
    "serverUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SetlistMember_pkey" PRIMARY KEY ("setlistId","userId")
);

-- CreateTable
CREATE TABLE "SetlistInvite" (
    "token" TEXT NOT NULL,
    "setlistId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "SetlistInvite_pkey" PRIMARY KEY ("token")
);

-- CreateIndex
CREATE INDEX "SetlistMember_userId_serverUpdatedAt_idx" ON "SetlistMember"("userId", "serverUpdatedAt");

-- CreateIndex
CREATE INDEX "SetlistInvite_setlistId_idx" ON "SetlistInvite"("setlistId");

-- AddForeignKey
ALTER TABLE "SetlistMember" ADD CONSTRAINT "SetlistMember_setlistId_fkey" FOREIGN KEY ("setlistId") REFERENCES "Setlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SetlistMember" ADD CONSTRAINT "SetlistMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SetlistInvite" ADD CONSTRAINT "SetlistInvite_setlistId_fkey" FOREIGN KEY ("setlistId") REFERENCES "Setlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
