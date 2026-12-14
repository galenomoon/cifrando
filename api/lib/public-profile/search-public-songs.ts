import { buildAvatarPath } from '@/lib/avatar-path'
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
  authorAvatarUrl: string | null
}

type PublicSongSearchRow = Omit<PublicSongSearchResult, 'authorAvatarUrl'> & {
  authorAvatarUpdatedAt: Date | null
}

export async function searchPublicSongs(tokens: string[]): Promise<PublicSongSearchResult[]> {
  const rows = await prisma.$queryRaw<PublicSongSearchRow[]>`
    WITH candidates AS (
      SELECT
        song.id,
        song.title,
        song.artist,
        song."originalKey",
        author."artistName" AS "authorName",
        author.username AS "authorUsername",
        avatar."updatedAt" AS "authorAvatarUpdatedAt",
        lower(unaccent(song.title || ' ' || song.artist)) AS song_text,
        lower(unaccent(author.username || ' ' || author."artistName")) AS author_text,
        lower(unaccent(coalesce(song.content, ''))) AS lyrics_text
      FROM "LibrarySong" song
      JOIN "User" author ON author.id = song."userId"
      LEFT JOIN "UserAvatar" avatar ON avatar."userId" = author.id
      WHERE song.origin = 'own' AND song.visibility = 'public' AND song."deletedAt" IS NULL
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
    SELECT candidates.id, candidates.title, candidates.artist, candidates."originalKey", candidates."authorName", candidates."authorUsername", candidates."authorAvatarUpdatedAt"
    FROM ranked
    JOIN candidates ON candidates.id = ranked.id
    ORDER BY ranked.score DESC, candidates.title ASC
    LIMIT ${MAXIMUM_RESULTS}
  `
  return rows.map(({ authorAvatarUpdatedAt, ...song }) => ({
    ...song,
    authorAvatarUrl: buildAvatarPath({ username: song.authorUsername, avatar: authorAvatarUpdatedAt ? { updatedAt: authorAvatarUpdatedAt } : null }),
  }))
}
