import { readSession, readSyncCursor, refreshSessionAccount, saveSyncCursor } from '../database/meta-repository'
import { postSync } from '../services/account-api'
import { OfflineError } from '../services/offline-error'
import { SessionExpiredError } from '../services/session-expired-error'
import { applyRemoteChanges } from './apply-remote-changes'
import { collectLocalChanges } from './collect-local-changes'
import { hydrateImportedSongs } from './hydrate-imported-songs'
import { buildSyncSnapshot } from './sync-snapshot'

export type SyncOutcome = 'signed-out' | 'synced' | 'offline' | 'expired' | 'error'

function describeSyncFailure(error: unknown): SyncOutcome {
  if (error instanceof SessionExpiredError) return 'expired'
  if (error instanceof OfflineError) return 'offline'
  return 'error'
}

export async function runSync(): Promise<SyncOutcome> {
  const session = await readSession()
  if (!session) return 'signed-out'
  const changes = await collectLocalChanges()
  const snapshot = buildSyncSnapshot(changes)
  try {
    const response = await postSync(session.token, { cursor: await readSyncCursor(), changes })
    await applyRemoteChanges(response.changes, snapshot)
    await saveSyncCursor(response.cursor)
    if (response.account) await refreshSessionAccount(response.account)
  } catch (error) {
    return describeSyncFailure(error)
  }
  await hydrateImportedSongs()
  return 'synced'
}
