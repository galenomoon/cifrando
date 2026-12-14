import type { SyncQueueKind } from '../sync/sync-queue-entry'

export const SYNC_QUEUE_KIND_LABELS: Record<SyncQueueKind, string> = {
  song: 'Música',
  preference: 'Tom e ajustes',
  songNote: 'Anotações',
  setlist: 'Repertório',
  setlistItem: 'Itens do repertório',
  deletion: 'Exclusão',
}
