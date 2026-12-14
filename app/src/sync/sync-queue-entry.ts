export type SyncQueueKind = 'song' | 'preference' | 'songNote' | 'setlist' | 'setlistItem' | 'deletion'

export type SyncQueueEntry = {
  key: string
  kind: SyncQueueKind
  title: string
  changedAt: number
}
