import { resolveSongVisibility } from '@cifrando/core'
import type { SyncChanges, SyncDeletion, SyncSong } from '@cifrando/core'
import { database } from '../database/cifrando-database'
import type { LibrarySong } from '../database/library-song'
import type { SyncSnapshot } from './sync-snapshot'
import { buildDeletionKey } from './sync-snapshot'

type VersionedLocalRecord = {
  updatedAt: number
  dirty: 0 | 1
}

function hasNewerLocalChange(local: VersionedLocalRecord | undefined, remoteTime: number) {
  return Boolean(local?.dirty && local.updatedAt > remoteTime)
}

function convertRemoteSong(remote: SyncSong, local: LibrarySong | undefined): LibrarySong {
  const remoteContent = remote.origin === 'import' ? null : remote.content
  const content = remoteContent ?? local?.content ?? ''
  const { isPublic: _isPublic, ...remoteFields } = remote
  return { ...remoteFields, content, visibility: resolveSongVisibility(remote), mediaLinks: remote.mediaLinks ?? [], authorUsername: remote.authorUsername ?? null, needsContent: content ? 0 : 1, dirty: 0 }
}

async function preserveLosingLocalText(local: LibrarySong | undefined, remote: SyncSong) {
  if (!local?.dirty || local.origin === 'import' || local.content === (remote.content ?? local.content)) return
  await database.songVersions.add({ songId: local.id, title: local.title, content: local.content, reason: 'conflict', createdAt: Date.now() })
}

async function applyRemoteDeletion(deletion: SyncDeletion) {
  if (deletion.entity === 'song') {
    if (hasNewerLocalChange(await database.songs.get(deletion.id), deletion.deletedAt)) return
    await database.songs.delete(deletion.id)
    await database.preferences.delete(deletion.id)
    return
  }
  if (deletion.entity === 'preference') {
    if (hasNewerLocalChange(await database.preferences.get(deletion.id), deletion.deletedAt)) return
    await database.preferences.delete(deletion.id)
    return
  }
  if (deletion.entity === 'setlist') {
    if (hasNewerLocalChange(await database.setlists.get(deletion.id), deletion.deletedAt)) return
    await database.setlists.delete(deletion.id)
    await database.setlistItems.where('setlistId').equals(deletion.id).delete()
    return
  }
  if (hasNewerLocalChange(await database.setlistItems.get(deletion.id), deletion.deletedAt)) return
  await database.setlistItems.delete(deletion.id)
}

async function markPushedRecordsClean(snapshot: SyncSnapshot) {
  const tables = [
    [database.songs, snapshot.songs],
    [database.preferences, snapshot.preferences],
    [database.songNotes, snapshot.songNotes],
    [database.setlists, snapshot.setlists],
    [database.setlistItems, snapshot.setlistItems],
  ] as const
  for (const [table, pushedVersions] of tables) {
    for (const [id, pushedUpdatedAt] of pushedVersions) {
      const current = (await table.get(id)) as VersionedLocalRecord | undefined
      if (current?.dirty && current.updatedAt === pushedUpdatedAt) await table.update(id, { dirty: 0 })
    }
  }
  for (const deletion of await database.deletions.toArray()) {
    if (snapshot.deletions.get(buildDeletionKey(deletion.entity, deletion.id)) === deletion.deletedAt) {
      await database.deletions.delete([deletion.entity, deletion.id])
    }
  }
}

export function applyRemoteChanges(changes: SyncChanges, snapshot: SyncSnapshot) {
  const tables = [database.songs, database.preferences, database.songNotes, database.setlists, database.setlistItems, database.deletions, database.songVersions, database.sharedSongs]
  return database.transaction('rw', tables, async () => {
    for (const remoteSong of changes.songs) {
      const local = await database.songs.get(remoteSong.id)
      if (hasNewerLocalChange(local, remoteSong.updatedAt)) continue
      await preserveLosingLocalText(local, remoteSong)
      await database.songs.put(convertRemoteSong(remoteSong, local))
    }
    for (const remotePreference of changes.preferences) {
      if (hasNewerLocalChange(await database.preferences.get(remotePreference.songId), remotePreference.updatedAt)) continue
      await database.preferences.put({ ...remotePreference, dirty: 0 })
    }
    for (const remoteNote of changes.songNotes ?? []) {
      if (hasNewerLocalChange(await database.songNotes.get(remoteNote.songId), remoteNote.updatedAt)) continue
      await database.songNotes.put({ ...remoteNote, dirty: 0 })
    }
    for (const remoteSetlist of changes.setlists) {
      if (hasNewerLocalChange(await database.setlists.get(remoteSetlist.id), remoteSetlist.updatedAt)) continue
      await database.setlists.put({ ...remoteSetlist, dirty: 0 })
    }
    for (const remoteSharedSong of changes.setlistSongs) {
      const local = await database.sharedSongs.get(remoteSharedSong.id)
      await database.sharedSongs.put(convertRemoteSong(remoteSharedSong, local))
    }
    for (const remoteItem of changes.setlistItems) {
      if (hasNewerLocalChange(await database.setlistItems.get(remoteItem.id), remoteItem.updatedAt)) continue
      await database.setlistItems.put({ ...remoteItem, dirty: 0 })
    }
    for (const deletion of changes.deletions) await applyRemoteDeletion(deletion)
    await markPushedRecordsClean(snapshot)
  })
}
