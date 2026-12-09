-- CreateTable
CREATE TABLE "SongNote" (
    "userId" TEXT NOT NULL,
    "songId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "serverUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SongNote_pkey" PRIMARY KEY ("userId","songId")
);

-- CreateIndex
CREATE INDEX "SongNote_userId_serverUpdatedAt_idx" ON "SongNote"("userId", "serverUpdatedAt");

-- AddForeignKey
ALTER TABLE "SongNote" ADD CONSTRAINT "SongNote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
