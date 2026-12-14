import type { LoginInput, RegistrationInput } from '@cifrando/core'
import { database } from '../database/cifrando-database'
import { clearSession, readSession, saveSession } from '../database/meta-repository'
import { countPendingChanges } from '../sync/count-pending-changes'
import { forgetOpenTabs } from '../stores/open-tabs-store'
import { runSync } from '../sync/run-sync'
import { requestSync } from '../sync/sync-scheduler'
import { updateSyncStatus } from '../sync/sync-status-store'
import { loginAccount, logoutAccount, registerAccount } from './account-api'
import type { AccountSession } from './account-session'

export type SignOutResult = { status: 'signed-out' } | { status: 'has-pending-changes'; pendingCount: number }

async function startSession(session: AccountSession) {
  await saveSession(session)
  updateSyncStatus('syncing')
  requestSync(0)
  return session
}

export async function signIn(input: LoginInput) {
  return startSession(await loginAccount(input))
}

export async function signUp(input: RegistrationInput) {
  return startSession(await registerAccount(input))
}

async function eraseLocalData() {
  await database.transaction('rw', [database.songs, database.preferences, database.setlists, database.setlistItems, database.deletions, database.meta, database.sharedSongs, database.songVersions, database.history, database.songNotes], async () => {
    await Promise.all([
      database.songs.clear(),
      database.preferences.clear(),
      database.setlists.clear(),
      database.setlistItems.clear(),
      database.deletions.clear(),
      database.meta.clear(),
      database.sharedSongs.clear(),
      database.songVersions.clear(),
      database.history.clear(),
      database.songNotes.clear(),
    ])
  })
}

export async function signOut({ discardPendingChanges = false } = {}): Promise<SignOutResult> {
  const session = await readSession()
  if (!session) return { status: 'signed-out' }
  await runSync()
  const pendingCount = await countPendingChanges()
  if (pendingCount > 0 && !discardPendingChanges) return { status: 'has-pending-changes', pendingCount }
  await logoutAccount(session.token)
  await eraseLocalData()
  await clearSession()
  forgetOpenTabs()
  updateSyncStatus('signed-out')
  return { status: 'signed-out' }
}
