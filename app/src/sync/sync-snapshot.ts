import type { SyncChanges } from '@cifrando/core'

export type SyncSnapshot = {
  songs: Map<string, number>
  preferences: Map<string, number>
  songNotes: Map<string, number>
  setlists: Map<string, number>
  setlistItems: Map<string, number>
  deletions: Map<string, number>
}

export function buildDeletionKey(entity: string, id: string) {
  return `${entity}:${id}`
}

export function buildSyncSnapshot(changes: SyncChanges): SyncSnapshot {
  return {
    songs: new Map(changes.songs.map(song => [song.id, song.updatedAt])),
    preferences: new Map(changes.preferences.map(preference => [preference.songId, preference.updatedAt])),
    songNotes: new Map(changes.songNotes.map(note => [note.songId, note.updatedAt])),
    setlists: new Map(changes.setlists.map(setlist => [setlist.id, setlist.updatedAt])),
    setlistItems: new Map(changes.setlistItems.map(item => [item.id, item.updatedAt])),
    deletions: new Map(changes.deletions.map(deletion => [buildDeletionKey(deletion.entity, deletion.id), deletion.deletedAt])),
  }
}
