import { liveQuery } from 'dexie'
import { readSession } from '../database/meta-repository'
import { countPendingChanges } from './count-pending-changes'
import { runSync } from './run-sync'
import { updateSyncStatus } from './sync-status-store'

const WRITE_DEBOUNCE_MS = 2000
const PERIODIC_SYNC_MS = 60_000

let isRunning = false
let hasQueuedRun = false
let scheduledRun: ReturnType<typeof setTimeout> | undefined

async function executeSync() {
  if (isRunning) {
    hasQueuedRun = true
    return
  }
  isRunning = true
  if (await readSession()) updateSyncStatus('syncing')
  updateSyncStatus(await runSync())
  isRunning = false
  if (!hasQueuedRun) return
  hasQueuedRun = false
  requestSync(0)
}

export function requestSync(delayMs = WRITE_DEBOUNCE_MS) {
  clearTimeout(scheduledRun)
  scheduledRun = setTimeout(executeSync, delayMs)
}

function syncWhenVisible() {
  if (document.visibilityState === 'visible') requestSync(0)
}

export function startSyncLoop() {
  const syncNow = () => requestSync(0)
  const markOffline = () => updateSyncStatus('offline')
  const pendingSubscription = liveQuery(countPendingChanges).subscribe(pendingCount => {
    if (pendingCount > 0) requestSync()
  })
  const periodicTimer = setInterval(syncNow, PERIODIC_SYNC_MS)
  window.addEventListener('online', syncNow)
  window.addEventListener('offline', markOffline)
  document.addEventListener('visibilitychange', syncWhenVisible)
  syncNow()
  return () => {
    pendingSubscription.unsubscribe()
    clearInterval(periodicTimer)
    window.removeEventListener('online', syncNow)
    window.removeEventListener('offline', markOffline)
    document.removeEventListener('visibilitychange', syncWhenVisible)
  }
}
