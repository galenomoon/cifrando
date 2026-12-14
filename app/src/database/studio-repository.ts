import { canPublishSong } from '@cifrando/core'
import type { SongVisibility } from '@cifrando/core'
import { readMonotonicTime } from '../utils/read-monotonic-time'
import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import type { SongVersionReason } from './song-version'

export type SongDraftChanges = Partial<Pick<LibrarySong, 'title' | 'artist' | 'originalKey' | 'content'>>

const NEW_COMPOSITION_CONTENT = '[Verso]\nC              G\n'

export function findForkOf(songId: string) {
  return database.songs.filter(song => song.origin === 'fork' && song.forkOfId === songId).first()
}

export function createFork(originalSongId: string): Promise<LibrarySong> {
  return database.transaction('rw', [database.songs, database.preferences, database.songVersions], async () => {
    const original = await database.songs.get(originalSongId)
    if (!original) throw new Error('A música original não está mais na biblioteca')
    const existingFork = await findForkOf(originalSongId)
    if (existingFork) return existingFork
    const now = readMonotonicTime()
    const fork: LibrarySong = {
      ...original,
      id: crypto.randomUUID(),
      sourceUrl: null,
      origin: 'fork',
      forkOfId: original.id,
      authorUsername: null,
      visibility: 'private',
      needsContent: 0,
      savedAt: now,
      updatedAt: now,
      dirty: 1,
    }
    await database.songs.add(fork)
    const originalPreference = await database.preferences.get(original.id)
    if (originalPreference) await database.preferences.put({ ...originalPreference, songId: fork.id, updatedAt: now, dirty: 1 })
    await database.songVersions.add({ songId: fork.id, title: fork.title, content: fork.content, reason: 'original', createdAt: now })
    return fork
  })
}

const unsavedCompositions = new Map<string, LibrarySong>()

function buildComposition(artistName: string): LibrarySong {
  const now = readMonotonicTime()
  return {
    id: crypto.randomUUID(),
    sourceUrl: null,
    title: 'Sem título',
    artist: artistName,
    originalKey: '',
    content: NEW_COMPOSITION_CONTENT,
    origin: 'own',
    forkOfId: null,
    visibility: 'private',
    mediaLinks: [],
    authorUsername: null,
    needsContent: 0,
    savedAt: now,
    updatedAt: now,
    dirty: 1,
  }
}

export async function createComposition(artistName: string): Promise<LibrarySong> {
  const composition = buildComposition(artistName)
  await database.songs.add(composition)
  return composition
}

export function startUnsavedComposition(artistName: string): LibrarySong {
  const composition = buildComposition(artistName)
  unsavedCompositions.set(composition.id, composition)
  return composition
}

export function findUnsavedComposition(songId: string) {
  return unsavedCompositions.get(songId)
}

export async function updateSongDraft(songId: string, changes: SongDraftChanges) {
  const now = readMonotonicTime()
  const updatedCount = await database.songs.update(songId, { ...changes, updatedAt: now, dirty: 1 })
  const unsavedComposition = unsavedCompositions.get(songId)
  if (updatedCount > 0 || !unsavedComposition) return
  unsavedCompositions.delete(songId)
  await database.songs.add({ ...unsavedComposition, ...changes, savedAt: now, updatedAt: now })
}

export async function setSongMediaLinks(songId: string, mediaLinks: string[]) {
  await database.songs.update(songId, { mediaLinks, updatedAt: readMonotonicTime(), dirty: 1 })
}

export async function setSongVisibility(songId: string, visibility: SongVisibility) {
  const song = await database.songs.get(songId)
  if (!song || !canPublishSong(song.origin)) return
  await database.songs.update(songId, { visibility, updatedAt: readMonotonicTime(), dirty: 1 })
}

export function listSongVersions(songId: string) {
  return database.songVersions.where('songId').equals(songId).reverse().sortBy('createdAt')
}

export async function snapshotSongVersion(songId: string, reason: SongVersionReason) {
  const song = await database.songs.get(songId)
  if (!song) return
  const [latestVersion] = await listSongVersions(songId)
  if (latestVersion?.content === song.content && latestVersion.title === song.title) return
  await database.songVersions.add({ songId, title: song.title, content: song.content, reason, createdAt: Date.now() })
}

export function restoreSongVersion(versionId: number) {
  return database.transaction('rw', database.songs, database.songVersions, async () => {
    const version = await database.songVersions.get(versionId)
    if (!version) return
    await snapshotSongVersion(version.songId, 'restore')
    await updateSongDraft(version.songId, { title: version.title, content: version.content })
  })
}
