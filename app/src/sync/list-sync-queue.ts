import type { SyncEntity } from '@cifrando/core'
import { database } from '../database/cifrando-database'
import { collectLocalChanges } from './collect-local-changes'
import type { SyncQueueEntry } from './sync-queue-entry'

const DELETED_ENTITY_LABELS: Record<SyncEntity, string> = {
  song: 'Música',
  preference: 'Ajustes de música',
  setlist: 'Repertório',
  setlistItem: 'Item de repertório',
}

async function readSongTitles() {
  const [songs, sharedSongs] = await Promise.all([database.songs.toArray(), database.sharedSongs.toArray()])
  return new Map([...sharedSongs, ...songs].map(song => [song.id, song.title]))
}

export async function listSyncQueue(): Promise<SyncQueueEntry[]> {
  const [changes, songTitles, setlists] = await Promise.all([collectLocalChanges(), readSongTitles(), database.setlists.toArray()])
  const setlistNames = new Map(setlists.map(setlist => [setlist.id, setlist.name]))
  const readSongTitle = (songId: string) => songTitles.get(songId) as string
  const entries: SyncQueueEntry[] = [
    ...changes.songs.map(song => ({ key: `song:${song.id}`, kind: 'song' as const, title: song.title, changedAt: song.updatedAt })),
    ...changes.preferences.map(preference => ({ key: `preference:${preference.songId}`, kind: 'preference' as const, title: readSongTitle(preference.songId), changedAt: preference.updatedAt })),
    ...changes.songNotes.map(note => ({ key: `songNote:${note.songId}`, kind: 'songNote' as const, title: readSongTitle(note.songId), changedAt: note.updatedAt })),
    ...changes.setlists.map(setlist => ({ key: `setlist:${setlist.id}`, kind: 'setlist' as const, title: setlist.name, changedAt: setlist.updatedAt })),
    ...changes.setlistItems.map(item => ({ key: `setlistItem:${item.id}`, kind: 'setlistItem' as const, title: setlistNames.get(item.setlistId) as string, changedAt: item.updatedAt })),
    ...changes.deletions.map(deletion => ({ key: `deletion:${deletion.entity}:${deletion.id}`, kind: 'deletion' as const, title: DELETED_ENTITY_LABELS[deletion.entity], changedAt: deletion.deletedAt })),
  ]
  return entries.sort((first, second) => second.changedAt - first.changedAt)
}
