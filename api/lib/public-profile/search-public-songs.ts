import { prisma } from '@/lib/prisma'

const MINIMUM_WORD_SIMILARITY = 0.4
const MAXIMUM_RESULTS = 20

export type PublicSongSearchResult = {
  id: string
  title: string
  artist: string
  originalKey: string
  authorName: string
  authorUsername: string
}

export function searchPublicSongs(tokens: string[]) {
  return prisma.$queryRaw<PublicSongSearchResult[]>`
    WITH candidates AS (
      SELECT
        song.id,
        song.title,
        song.artist,
        song."originalKey",
        author."artistName" AS "authorName",
        author.username AS "authorUsername",
        lower(unaccent(song.title || ' ' || song.artist)) AS song_text,
        lower(unaccent(author.username || ' ' || author."artistName")) AS author_text,
        lower(unaccent(coalesce(song.content, ''))) AS lyrics_text
      FROM "LibrarySong" song
      JOIN "User" author ON author.id = song."userId"
      WHERE song.origin = 'own' AND song."isPublic" AND song."deletedAt" IS NULL
    ),
    token_matches AS (
      SELECT
        candidates.id,
        greatest(word_similarity(token, song_text), word_similarity(token, author_text), word_similarity(token, lyrics_text)) AS similarity,
        greatest(word_similarity(token, song_text) * 3, word_similarity(token, author_text) * 2, word_similarity(token, lyrics_text)) AS weighted_similarity
      FROM candidates
      CROSS JOIN unnest(${tokens}::text[]) AS token
    ),
    ranked AS (
      SELECT id, sum(weighted_similarity) AS score
      FROM token_matches
      GROUP BY id
      HAVING min(similarity) >= ${MINIMUM_WORD_SIMILARITY}
    )
    SELECT candidates.id, candidates.title, candidates.artist, candidates."originalKey", candidates."authorName", candidates."authorUsername"
    FROM ranked
    JOIN candidates ON candidates.id = ranked.id
    ORDER BY ranked.score DESC, candidates.title ASC
    LIMIT ${MAXIMUM_RESULTS}
  `
}
