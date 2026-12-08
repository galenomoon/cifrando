-- AlterTable
ALTER TABLE "LibrarySong" ADD COLUMN     "isPublic" BOOLEAN NOT NULL DEFAULT false;

UPDATE "LibrarySong" AS song
SET "isPublic" = true
FROM "Cifra" AS cifra
WHERE cifra."id" = song."id" AND cifra."isPublic" = true AND song."origin" = 'own';
