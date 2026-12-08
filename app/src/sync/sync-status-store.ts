export type SyncState = 'signed-out' | 'syncing' | 'synced' | 'offline' | 'expired' | 'error'

export type SyncStatus = {
  state: SyncState
  lastSyncedAt: number | null
}

const listeners = new Set<() => void>()
let currentStatus: SyncStatus = { state: 'signed-out', lastSyncedAt: null }

export function readSyncStatus() {
  return currentStatus
}

export function updateSyncStatus(state: SyncState) {
  const lastSyncedAt = state === 'synced' ? Date.now() : currentStatus.lastSyncedAt
  currentStatus = { state, lastSyncedAt }
  listeners.forEach(notify => notify())
}

export function subscribeToSyncStatus(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
