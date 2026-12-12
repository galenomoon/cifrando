import { DEFAULT_LIBRARY_SORT_MODE, isLibrarySortMode } from '@cifrando/core'
import type { LibrarySortMode, PublicProfileLink, SyncAccount } from '@cifrando/core'
import type { AccountSession } from '../services/account-session'
import { database } from './cifrando-database'

const SESSION_KEY = 'session'
const SYNC_CURSOR_KEY = 'syncCursor'
const LIBRARY_SORT_KEY = 'librarySort'

export async function readSession(): Promise<AccountSession | null> {
  const entry = await database.meta.get(SESSION_KEY)
  return (entry?.value as AccountSession | undefined) ?? null
}

export function saveSession(session: AccountSession) {
  return database.meta.put({ key: SESSION_KEY, value: session })
}

export async function refreshSessionAccount(account: SyncAccount) {
  const session = await readSession()
  if (!session) return
  const isUnchanged = session.user.username === account.username && session.user.artistName === account.artistName && session.user.avatarUrl === account.avatarUrl
  if (isUnchanged) return
  await saveSession({ ...session, user: { ...session.user, ...account } })
}

export async function saveSessionProfileLinks(profileLinks: PublicProfileLink[]) {
  const session = await readSession()
  if (!session) return
  if (JSON.stringify(session.user.profileLinks) === JSON.stringify(profileLinks)) return
  await saveSession({ ...session, user: { ...session.user, profileLinks } })
}

export function clearSession() {
  return database.meta.delete(SESSION_KEY)
}

export async function readSyncCursor(): Promise<number | null> {
  const entry = await database.meta.get(SYNC_CURSOR_KEY)
  return (entry?.value as number | undefined) ?? null
}

export function saveSyncCursor(cursor: number) {
  return database.meta.put({ key: SYNC_CURSOR_KEY, value: cursor })
}

export async function readLibrarySortMode(): Promise<LibrarySortMode> {
  const entry = await database.meta.get(LIBRARY_SORT_KEY)
  return isLibrarySortMode(entry?.value) ? entry.value : DEFAULT_LIBRARY_SORT_MODE
}

export function saveLibrarySortMode(mode: LibrarySortMode) {
  return database.meta.put({ key: LIBRARY_SORT_KEY, value: mode })
}

export async function countPendingChanges() {
  const counts = await Promise.all([
    database.songs.where('dirty').equals(1).count(),
    database.preferences.where('dirty').equals(1).count(),
    database.setlists.where('dirty').equals(1).count(),
    database.setlistItems.where('dirty').equals(1).count(),
    database.deletions.count(),
  ])
  return counts.reduce((total, count) => total + count, 0)
}
