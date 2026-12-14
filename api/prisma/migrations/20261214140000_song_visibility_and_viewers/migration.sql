-- AlterTable
ALTER TABLE "LibrarySong" ADD COLUMN "visibility" TEXT NOT NULL DEFAULT 'private';

UPDATE "LibrarySong" SET "visibility" = 'public' WHERE "isPublic" = true;

ALTER TABLE "LibrarySong" DROP COLUMN "isPublic";

-- CreateTable
CREATE TABLE "SongViewer" (
    "songId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SongViewer_pkey" PRIMARY KEY ("songId","userId")
);

-- CreateTable
CREATE TABLE "SongInvite" (
    "token" TEXT NOT NULL,
    "songId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "SongInvite_pkey" PRIMARY KEY ("token")
);

-- CreateIndex
CREATE INDEX "SongViewer_userId_idx" ON "SongViewer"("userId");

-- CreateIndex
CREATE INDEX "SongInvite_songId_idx" ON "SongInvite"("songId");

-- AddForeignKey
ALTER TABLE "SongViewer" ADD CONSTRAINT "SongViewer_songId_fkey" FOREIGN KEY ("songId") REFERENCES "LibrarySong"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongViewer" ADD CONSTRAINT "SongViewer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongInvite" ADD CONSTRAINT "SongInvite_songId_fkey" FOREIGN KEY ("songId") REFERENCES "LibrarySong"("id") ON DELETE CASCADE ON UPDATE CASCADE;
