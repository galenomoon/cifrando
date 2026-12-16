import { createEmptySyncChanges } from '@cifrando/core'
import type { SyncChanges, SyncSong } from '@cifrando/core'
import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../database/cifrando-database'
import type { LibrarySong } from '../database/library-song'
import { resetDatabase } from '../test/reset-database'
import { applyRemoteChanges } from './apply-remote-changes'
import { buildSyncSnapshot } from './sync-snapshot'

const EMPTY_SNAPSHOT = buildSyncSnapshot(createEmptySyncChanges())
const PREFERENCE = { transposeOffset: 0, capo: 0, fontSize: 15, columns: 'one' as const, simplify: false, scrollSpeed: 1, tempo: 0, beatsPerBar: 4 as const }
const SETLIST = { name: 'Show', eventDate: null, notes: '', createdAt: 1, role: 'owner' as const, members: [] }
const ITEM = { setlistId: 'show', position: 'a', kind: 'song' as const, songId: 'musica', label: '', note: '', transposeOverride: null, addedById: null }

function buildRemoteSong(id: string, overrides: Partial<SyncSong> = {}): SyncSong {
  return { id, origin: 'own', sourceUrl: null, title: id, artist: 'Ana', originalKey: 'C', content: 'remoto', forkOfId: null, isPublic: false, visibility: 'private', mediaLinks: [], savedAt: 1, updatedAt: 20, ...overrides }
}

function buildLocalSong(id: string, overrides: Partial<LibrarySong> = {}): LibrarySong {
  return { id, origin: 'own', sourceUrl: null, title: id, artist: 'Ana', originalKey: 'C', content: 'local', forkOfId: null, visibility: 'private', mediaLinks: [], authorUsername: null, needsContent: 0, savedAt: 1, updatedAt: 10, dirty: 0, ...overrides }
}

function applyChanges(changes: Partial<SyncChanges>) {
  return applyRemoteChanges({ ...createEmptySyncChanges(), ...changes }, EMPTY_SNAPSHOT)
}

async function listConflictVersions() {
  return (await database.songVersions.toArray()).map(version => version.songId)
}

describe('aplicar mudanças de outro aparelho', () => {
  beforeEach(resetDatabase)

  it('traz os links para ouvir e trata servidor antigo, sem links, como lista vazia', async () => {
    const fromOldServer = buildRemoteSong('antiga')
    Reflect.deleteProperty(fromOldServer, 'mediaLinks')
    await applyChanges({ songs: [buildRemoteSong('nova', { mediaLinks: ['https://youtu.be/dQw4w9WgXcQ'] }), fromOldServer] })
    expect((await database.songs.get('nova'))?.mediaLinks).toEqual(['https://youtu.be/dQw4w9WgXcQ'])
    expect((await database.songs.get('antiga'))?.mediaLinks).toEqual([])
  })

  it('guarda como versão só o texto local pendente que perdeu e era diferente', async () => {
    await database.songs.bulkPut([
      buildLocalSong('limpa'),
      buildLocalSong('importada', { origin: 'import', dirty: 1, sourceUrl: 'https://cifra/importada' }),
      buildLocalSong('igual', { dirty: 1, content: 'remoto' }),
      buildLocalSong('sem-texto-remoto', { dirty: 1 }),
      buildLocalSong('perdeu', { dirty: 1 }),
      buildLocalSong('venceu', { dirty: 1, updatedAt: 30 }),
    ])
    await applyChanges({
      songs: [
        buildRemoteSong('nova'),
        buildRemoteSong('limpa'),
        buildRemoteSong('importada', { origin: 'import', sourceUrl: 'https://cifra/importada', content: null }),
        buildRemoteSong('igual'),
        buildRemoteSong('sem-texto-remoto', { content: null }),
        buildRemoteSong('perdeu'),
        buildRemoteSong('venceu'),
      ],
    })
    expect(await listConflictVersions()).toEqual(['perdeu'])
    expect(await database.songs.get('venceu')).toMatchObject({ content: 'local', dirty: 1 })
    expect(await database.songs.get('importada')).toMatchObject({ content: 'local', needsContent: 0, dirty: 0 })
    expect(await database.songs.get('sem-texto-remoto')).toMatchObject({ content: 'local', dirty: 0 })
    expect(await database.songs.get('nova')).toMatchObject({ content: 'remoto', needsContent: 0 })
  })

  it('importada nova chega sem texto e fica esperando buscar no Cifra Club', async () => {
    await applyChanges({ setlistSongs: [buildRemoteSong('da-bia', { origin: 'import', sourceUrl: 'https://cifra/bia', content: null })] })
    expect(await database.sharedSongs.get('da-bia')).toMatchObject({ content: '', needsContent: 1 })
    await database.sharedSongs.update('da-bia', { content: 'buscado', needsContent: 0 })
    await applyChanges({ setlistSongs: [buildRemoteSong('da-bia', { origin: 'import', sourceUrl: 'https://cifra/bia', content: null })] })
    expect(await database.sharedSongs.get('da-bia')).toMatchObject({ content: 'buscado', needsContent: 0 })
  })

  it('preferências, notas, repertórios e itens locais mais novos vencem os remotos', async () => {
    await database.preferences.bulkPut([
      { songId: 'nova-local', ...PREFERENCE, capo: 5, updatedAt: 30, dirty: 1 },
      { songId: 'velha-local', ...PREFERENCE, capo: 5, updatedAt: 10, dirty: 1 },
    ])
    await database.songNotes.bulkPut([
      { songId: 'nova-local', content: 'local', updatedAt: 30, dirty: 1 },
      { songId: 'velha-local', content: 'local', updatedAt: 10, dirty: 1 },
    ])
    await database.setlists.bulkPut([
      { id: 'nova-local', ...SETLIST, name: 'Local', updatedAt: 30, dirty: 1 },
      { id: 'velha-local', ...SETLIST, name: 'Local', updatedAt: 10, dirty: 1 },
    ])
    await database.setlistItems.bulkPut([
      { id: 'nova-local', ...ITEM, label: 'local', updatedAt: 30, dirty: 1 },
      { id: 'velha-local', ...ITEM, label: 'local', updatedAt: 10, dirty: 1 },
    ])
    await applyChanges({
      preferences: ['nova-local', 'velha-local'].map(songId => ({ songId, ...PREFERENCE, capo: 1, updatedAt: 20 })),
      songNotes: ['nova-local', 'velha-local'].map(songId => ({ songId, content: 'remoto', updatedAt: 20 })),
      setlists: ['nova-local', 'velha-local'].map(id => ({ id, ...SETLIST, name: 'Remoto', updatedAt: 20 })),
      setlistItems: ['nova-local', 'velha-local'].map(id => ({ id, ...ITEM, label: 'remoto', updatedAt: 20 })),
    })
    expect((await database.preferences.toArray()).map(preference => [preference.songId, preference.capo])).toEqual([['nova-local', 5], ['velha-local', 1]])
    expect((await database.songNotes.toArray()).map(note => [note.songId, note.content])).toEqual([['nova-local', 'local'], ['velha-local', 'remoto']])
    expect((await database.setlists.toArray()).map(setlist => [setlist.id, setlist.name])).toEqual([['nova-local', 'Local'], ['velha-local', 'Remoto']])
    expect((await database.setlistItems.toArray()).map(item => [item.id, item.label])).toEqual([['nova-local', 'local'], ['velha-local', 'remoto']])
  })

  it('servidor antigo sem notas não quebra o sync', async () => {
    const { songNotes: _songNotes, ...changesWithoutNotes } = createEmptySyncChanges()
    await expect(applyRemoteChanges(changesWithoutNotes as SyncChanges, EMPTY_SNAPSHOT)).resolves.toBeUndefined()
  })

  it('exclusões remotas apagam o que não mudou depois aqui', async () => {
    await database.songs.bulkPut([buildLocalSong('apagar'), buildLocalSong('manter', { dirty: 1, updatedAt: 30 })])
    await database.preferences.bulkPut([
      { songId: 'apagar', ...PREFERENCE, updatedAt: 1, dirty: 0 },
      { songId: 'pref-apagar', ...PREFERENCE, updatedAt: 1, dirty: 0 },
      { songId: 'pref-manter', ...PREFERENCE, updatedAt: 30, dirty: 1 },
    ])
    await database.setlists.bulkPut([
      { id: 'show', ...SETLIST, updatedAt: 1, dirty: 0 },
      { id: 'show-manter', ...SETLIST, updatedAt: 30, dirty: 1 },
    ])
    await database.setlistItems.bulkPut([
      { id: 'item-do-show', ...ITEM, updatedAt: 1, dirty: 0 },
      { id: 'item-apagar', ...ITEM, setlistId: 'outro', updatedAt: 1, dirty: 0 },
      { id: 'item-manter', ...ITEM, setlistId: 'outro', updatedAt: 30, dirty: 1 },
    ])
    const deletedAt = 20
    await applyChanges({
      deletions: [
        { entity: 'song', id: 'apagar', deletedAt },
        { entity: 'song', id: 'manter', deletedAt },
        { entity: 'preference', id: 'pref-apagar', deletedAt },
        { entity: 'preference', id: 'pref-manter', deletedAt },
        { entity: 'setlist', id: 'show', deletedAt },
        { entity: 'setlist', id: 'show-manter', deletedAt },
        { entity: 'setlistItem', id: 'item-apagar', deletedAt },
        { entity: 'setlistItem', id: 'item-manter', deletedAt },
      ],
    })
    expect(await database.songs.toCollection().primaryKeys()).toEqual(['manter'])
    expect(await database.preferences.toCollection().primaryKeys()).toEqual(['pref-manter'])
    expect(await database.setlists.toCollection().primaryKeys()).toEqual(['show-manter'])
    expect(await database.setlistItems.toCollection().primaryKeys()).toEqual(['item-manter'])
  })

  it('marca como enviado só o que não mudou durante o envio', async () => {
    await database.songs.bulkPut([buildLocalSong('enviada', { dirty: 1 }), buildLocalSong('mudou', { dirty: 1, updatedAt: 15 })])
    await database.deletions.bulkPut([
      { entity: 'song', id: 'enviada-antes', deletedAt: 5 },
      { entity: 'song', id: 'apagada-de-novo', deletedAt: 9 },
    ])
    const snapshot = buildSyncSnapshot({
      ...createEmptySyncChanges(),
      songs: [buildRemoteSong('enviada', { updatedAt: 10 }), buildRemoteSong('mudou', { updatedAt: 10 }), buildRemoteSong('sumiu', { updatedAt: 10 })],
      deletions: [
        { entity: 'song', id: 'enviada-antes', deletedAt: 5 },
        { entity: 'song', id: 'apagada-de-novo', deletedAt: 6 },
      ],
    })
    await applyRemoteChanges(createEmptySyncChanges(), snapshot)
    expect((await database.songs.toArray()).map(song => [song.id, song.dirty])).toEqual([['enviada', 0], ['mudou', 1]])
    expect((await database.deletions.toArray()).map(deletion => deletion.id)).toEqual(['apagada-de-novo'])
  })
})
