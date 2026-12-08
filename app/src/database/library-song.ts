export type SongOrigin = 'import'

export type LibrarySong = {
  id: string
  sourceUrl: string
  title: string
  artist: string
  originalKey: string
  content: string
  origin: SongOrigin
  savedAt: number
  updatedAt: number
}
