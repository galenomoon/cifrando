export type HistoryEntryKind = 'song' | 'cifra-club'

export type HistoryEntry = {
  key: string
  kind: HistoryEntryKind
  path: string
  sourceUrl: string | null
  title: string
  artist: string
  openedAt: number
}
