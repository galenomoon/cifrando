import type { SyncState } from '../sync/sync-status-store'

type SyncStatusDescription = {
  label: string
  tone: 'neutral' | 'ok' | 'warning'
}

function describePending(pendingCount: number) {
  if (pendingCount === 1) return '1 alteração na fila'
  return `${pendingCount} alterações na fila`
}

export function describeSyncStatus(state: SyncState, pendingCount: number, isSignedIn: boolean): SyncStatusDescription {
  if (!isSignedIn) return { label: 'Só neste aparelho', tone: 'neutral' }
  if (state === 'syncing') return { label: 'Sincronizando…', tone: 'neutral' }
  if (state === 'expired') return { label: 'Entre de novo para sincronizar', tone: 'warning' }
  if (state === 'offline') return { label: pendingCount > 0 ? `Offline · ${describePending(pendingCount)}` : 'Offline · tudo disponível', tone: 'warning' }
  if (state === 'error') return { label: 'Não sincronizou: tentando de novo', tone: 'warning' }
  if (pendingCount > 0) return { label: describePending(pendingCount), tone: 'neutral' }
  return { label: 'Sincronizado', tone: 'ok' }
}
