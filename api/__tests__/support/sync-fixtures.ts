import { createEmptySyncChanges } from '@cifrando/core'
import type { SyncChanges, SyncPreference, SyncSetlist, SyncSetlistItem, SyncSong } from '@cifrando/core'
import { POST as register } from '@/app/api/auth/register/route'
import { POST as sync } from '@/app/api/sync/route'
import { buildJsonRequest } from './requests'

export async function registerUser(username: string) {
  const response = await register(
    buildJsonRequest('/api/auth/register', { email: `${username}@exemplo.com`, username, artistName: username, password: 'segredo123' }),
  )
  return (await response.json()).token as string
}

export async function runSync(token: string, cursor: number | null, changes: Partial<SyncChanges> = {}) {
  const merged = { ...createEmptySyncChanges(), ...changes }
  const pushableChanges = { songs: merged.songs, preferences: merged.preferences, songNotes: merged.songNotes, setlists: merged.setlists, setlistItems: merged.setlistItems, deletions: merged.deletions }
  const response = await sync(buildJsonRequest('/api/sync', { cursor, changes: pushableChanges }, token))
  return { status: response.status, body: await response.json() }
}

export function buildSong(overrides: Partial<SyncSong> = {}): SyncSong {
  return {
    id: 'song-1',
    origin: 'import',
    sourceUrl: 'https://www.cifraclub.com.br/toquinho/aquarela/',
    title: 'Aquarela',
    artist: 'Toquinho',
    originalKey: 'G',
    content: 'G  D\nnuma folha',
    visibility: 'private',
    mediaLinks: [],
    forkOfId: null,
    isPublic: false,
    savedAt: 1000,
    updatedAt: 1000,
    ...overrides,
  }
}

export function buildPreference(overrides: Partial<SyncPreference> = {}): SyncPreference {
  return { songId: 'song-1', transposeOffset: 2, capo: 0, fontSize: 15, columns: 'auto', simplify: false, scrollSpeed: 1, tempo: 0, beatsPerBar: 4, updatedAt: 1000, ...overrides }
}

export function buildSetlist(overrides: Partial<SyncSetlist> = {}): SyncSetlist {
  return { id: 'setlist-1', name: 'Bar do Zé', eventDate: '2026-12-14', notes: '', createdAt: 1000, updatedAt: 1000, role: 'owner', members: [], ...overrides }
}

export function buildSetlistItem(overrides: Partial<SyncSetlistItem> = {}): SyncSetlistItem {
  return { id: 'item-1', setlistId: 'setlist-1', position: 'V', kind: 'song', songId: 'song-1', label: '', note: '', transposeOverride: null, addedById: null, updatedAt: 1000, ...overrides }
}
