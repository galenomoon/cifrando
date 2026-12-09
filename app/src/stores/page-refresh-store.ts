import { requestSync } from '../sync/sync-scheduler'

const listeners = new Set<() => void>()
let refreshCount = 0

export function refreshCurrentPage() {
  refreshCount += 1
  listeners.forEach(notify => notify())
  requestSync(0)
}

export function readPageRefreshCount() {
  return refreshCount
}

export function subscribeToPageRefresh(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
