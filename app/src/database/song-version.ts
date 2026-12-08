export type SongVersionReason = 'session' | 'conflict' | 'restore' | 'original'

export type SongVersion = {
  id?: number
  songId: string
  title: string
  content: string
  reason: SongVersionReason
  createdAt: number
}
