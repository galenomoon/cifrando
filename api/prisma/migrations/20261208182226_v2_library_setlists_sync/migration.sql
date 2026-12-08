-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userAgent" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LibrarySong" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "title" TEXT NOT NULL,
    "artist" TEXT NOT NULL DEFAULT '',
    "originalKey" TEXT NOT NULL DEFAULT '',
    "content" TEXT,
    "forkOfId" TEXT,
    "savedAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "serverUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LibrarySong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SongPreference" (
    "userId" TEXT NOT NULL,
    "songId" TEXT NOT NULL,
    "transposeOffset" INTEGER NOT NULL DEFAULT 0,
    "capo" INTEGER NOT NULL DEFAULT 0,
    "fontSize" INTEGER NOT NULL DEFAULT 15,
    "columns" TEXT NOT NULL DEFAULT 'auto',
    "simplify" BOOLEAN NOT NULL DEFAULT false,
    "scrollSpeed" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "serverUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SongPreference_pkey" PRIMARY KEY ("userId","songId")
);

-- CreateTable
CREATE TABLE "Setlist" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "eventDate" TEXT,
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "serverUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Setlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SetlistItem" (
    "id" TEXT NOT NULL,
    "setlistId" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "songId" TEXT,
    "label" TEXT NOT NULL DEFAULT '',
    "note" TEXT NOT NULL DEFAULT '',
    "transposeOverride" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "serverUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SetlistItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "LibrarySong_userId_serverUpdatedAt_idx" ON "LibrarySong"("userId", "serverUpdatedAt");

-- CreateIndex
CREATE INDEX "SongPreference_userId_serverUpdatedAt_idx" ON "SongPreference"("userId", "serverUpdatedAt");

-- CreateIndex
CREATE INDEX "Setlist_ownerId_serverUpdatedAt_idx" ON "Setlist"("ownerId", "serverUpdatedAt");

-- CreateIndex
CREATE INDEX "SetlistItem_setlistId_serverUpdatedAt_idx" ON "SetlistItem"("setlistId", "serverUpdatedAt");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LibrarySong" ADD CONSTRAINT "LibrarySong_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongPreference" ADD CONSTRAINT "SongPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setlist" ADD CONSTRAINT "Setlist_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SetlistItem" ADD CONSTRAINT "SetlistItem_setlistId_fkey" FOREIGN KEY ("setlistId") REFERENCES "Setlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Dados do app antigo -> modelo v2. As tabelas antigas continuam intactas.

INSERT INTO "LibrarySong" ("id", "userId", "origin", "sourceUrl", "title", "artist", "originalKey", "content", "forkOfId", "savedAt", "updatedAt")
SELECT c."id", c."userId", 'own', NULL, c."title", COALESCE(c."artist", ''), COALESCE(c."key", ''), c."content", NULL, c."createdAt", c."updatedAt"
FROM "Cifra" c;

INSERT INTO "LibrarySong" ("id", "userId", "origin", "sourceUrl", "title", "artist", "originalKey", "content", "forkOfId", "savedAt", "updatedAt")
SELECT 'saved-' || s."id", s."userId", 'fork', NULL, c."title", COALESCE(c."artist", ''), COALESCE(c."key", ''), c."content", c."id", s."savedAt", s."savedAt"
FROM "SavedCifra" s
JOIN "Cifra" c ON c."id" = s."cifraId"
WHERE c."userId" <> s."userId";

INSERT INTO "SongPreference" ("userId", "songId", "transposeOffset", "capo", "updatedAt")
SELECT c."userId", c."id", COALESCE(p."transposeOffset", 0), c."capo", CURRENT_TIMESTAMP
FROM "Cifra" c
LEFT JOIN "CifraPreference" p ON p."cifraId" = c."id" AND p."userId" = c."userId"
WHERE p."id" IS NOT NULL OR c."capo" > 0;

INSERT INTO "SongPreference" ("userId", "songId", "transposeOffset", "capo", "updatedAt")
SELECT s."userId", 'saved-' || s."id", COALESCE(p."transposeOffset", s."transposeOffset"), s."capo", CURRENT_TIMESTAMP
FROM "SavedCifra" s
JOIN "Cifra" c ON c."id" = s."cifraId"
LEFT JOIN "CifraPreference" p ON p."cifraId" = s."cifraId" AND p."userId" = s."userId"
WHERE c."userId" <> s."userId";

INSERT INTO "Setlist" ("id", "ownerId", "name", "eventDate", "notes", "createdAt", "updatedAt")
SELECT l."id", l."userId", l."name", NULL, '', l."createdAt", l."updatedAt"
FROM "Lista" l;

INSERT INTO "SetlistItem" ("id", "setlistId", "position", "kind", "songId", "updatedAt")
SELECT
  i."id",
  i."listaId",
  chr(65 + LEAST(i."position", 675) / 26) || chr(65 + LEAST(i."position", 675) % 26),
  'song',
  CASE WHEN c."userId" = l."userId" THEN c."id" ELSE 'saved-' || s."id" END,
  l."updatedAt"
FROM "ListaItem" i
JOIN "Lista" l ON l."id" = i."listaId"
JOIN "Cifra" c ON c."id" = i."cifraId"
LEFT JOIN "SavedCifra" s ON s."cifraId" = c."id" AND s."userId" = l."userId"
WHERE c."userId" = l."userId" OR s."id" IS NOT NULL;
