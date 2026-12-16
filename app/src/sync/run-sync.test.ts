import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../database/cifrando-database'
import { readSession, readSyncCursor, saveSession } from '../database/meta-repository'
import { listSetlistItems, updateSetlist } from '../database/setlists-repository'
import { deleteSong } from '../database/songs-repository'
import { installFakeSyncServer } from '../test/fake-sync-server'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { runSync } from './run-sync'

const SESSION = { token: 'token-ana', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana' } }

function buildRemoteSong(id: string, overrides = {}) {
  return {
    id,
    origin: 'import' as const,
    sourceUrl: `https://www.cifraclub.com.br/artista/${id}/`,
    title: `Remota ${id}`,
    artist: 'Artista',
    originalKey: 'D',
    content: null,
    forkOfId: null,
    isPublic: false,
    visibility: 'private' as const,
    mediaLinks: [],
    savedAt: 100,
    updatedAt: 100,
    ...overrides,
  }
}

describe('runSync', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('sem conta não envia nada', async () => {
    const { fetchMock } = installFakeSyncServer()
    await seedShow()
    expect(await runSync()).toBe('signed-out')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('envia o que está pendente sem o texto do Cifra Club e depois marca como enviado', async () => {
    const { setlist, songs } = await seedShow()
    await saveSession(SESSION)
    const { receivedRequests, fetchMock } = installFakeSyncServer()
    expect(await runSync()).toBe('synced')
    const [request] = receivedRequests
    expect(request.cursor).toBeNull()
    expect(request.changes.songs).toHaveLength(3)
    expect(request.changes.songs.every(song => song.content === null)).toBe(true)
    expect(request.changes.setlists.map(item => item.id)).toEqual([setlist.id])
    expect(request.changes.setlistItems).toHaveLength(4)
    expect(fetchMock.mock.calls[0][1].headers).toMatchObject({ Authorization: 'Bearer token-ana' })
    expect(await database.songs.where('dirty').equals(1).count()).toBe(0)
    expect((await database.songs.get(songs[0].id))?.content).toContain('primeira letra')
    expect(await readSyncCursor()).toBe(777)
  })

  it('envia exclusões e limpa a fila depois', async () => {
    const { songs } = await seedShow()
    await saveSession(SESSION)
    await deleteSong(songs[1].id)
    const { receivedRequests } = installFakeSyncServer()
    await runSync()
    expect(receivedRequests[0].changes.deletions.map(deletion => deletion.entity).sort()).toEqual(['preference', 'setlistItem', 'song'])
    expect(await database.deletions.count()).toBe(0)
  })

  it('o que muda durante o envio continua pendente', async () => {
    const { setlist } = await seedShow()
    await saveSession(SESSION)
    installFakeSyncServer({ onSync: () => updateSetlist(setlist.id, { name: 'Mudou no meio' }) })
    await runSync()
    expect(await database.setlists.get(setlist.id)).toMatchObject({ name: 'Mudou no meio', dirty: 1 })
  })

  it('recebe músicas, preferências e repertórios de outro aparelho e busca o texto das importadas', async () => {
    await saveSession(SESSION)
    installFakeSyncServer({
      importedContent: 'D  A\nbuscada',
      respondWith: {
        songs: [buildRemoteSong('remota'), buildRemoteSong('propria', { origin: 'own', sourceUrl: null, content: 'D  G\nminha' })],
        preferences: [{ songId: 'remota', transposeOffset: 3, capo: 1, fontSize: 18, columns: 'two', simplify: true, scrollSpeed: 1.5, tempo: 92, beatsPerBar: 3, updatedAt: 100 }],
        setlists: [{ id: 'show', name: 'Show', eventDate: null, notes: '', createdAt: 100, updatedAt: 100, role: 'owner', members: [] }],
        setlistItems: [{ id: 'item', setlistId: 'show', position: 'V', kind: 'song', songId: 'remota', label: '', note: '', transposeOverride: 2, addedById: null, updatedAt: 100 }],
      },
    })
    expect(await runSync()).toBe('synced')
    expect(await database.songs.get('remota')).toMatchObject({ content: 'D  A\nbuscada', needsContent: 0, dirty: 0 })
    expect(await database.songs.get('propria')).toMatchObject({ content: 'D  G\nminha', origin: 'own' })
    expect(await database.preferences.get('remota')).toMatchObject({ transposeOffset: 3, columns: 'two', dirty: 0 })
    expect(await listSetlistItems('show')).toEqual([expect.objectContaining({ songId: 'remota', transposeOverride: 2 })])
  })

  it('mudança local mais nova e ainda não enviada vence a remota', async () => {
    const { setlist } = await seedShow()
    await saveSession(SESSION)
    const localSetlist = await database.setlists.get(setlist.id)
    installFakeSyncServer({ respondWith: { setlists: [{ ...localSetlist!, name: 'Velho do servidor', updatedAt: 1 }] } })
    await runSync()
    expect((await database.setlists.get(setlist.id))?.name).toBe('Bar do Zé')
  })

  it('quando o outro aparelho vence, o texto local que perdeu vira uma versão guardada', async () => {
    await saveSession(SESSION)
    await database.songs.add({
      id: 'minha', sourceUrl: null, title: 'Minha', artist: 'Ana', originalKey: 'C', content: 'texto local', origin: 'own',
      forkOfId: null, visibility: 'private', mediaLinks: [], authorUsername: null, needsContent: 0, savedAt: 1, updatedAt: 10, dirty: 1,
    })
    installFakeSyncServer({ respondWith: { songs: [buildRemoteSong('minha', { origin: 'own', sourceUrl: null, content: 'texto remoto', updatedAt: 20 })] } })
    await runSync()
    expect((await database.songs.get('minha'))?.content).toBe('texto remoto')
    expect(await database.songVersions.where('songId').equals('minha').toArray()).toEqual([
      expect.objectContaining({ content: 'texto local', reason: 'conflict' }),
    ])
  })

  it('exclusão remota de repertório apaga os itens dele', async () => {
    const { setlist } = await seedShow()
    await saveSession(SESSION)
    await database.setlists.update(setlist.id, { dirty: 0 })
    await database.setlistItems.toCollection().modify({ dirty: 0 })
    installFakeSyncServer({ respondWith: { deletions: [{ entity: 'setlist', id: setlist.id, deletedAt: Date.now() + 1000 }] } })
    await runSync()
    expect(await database.setlists.get(setlist.id)).toBeUndefined()
    expect(await listSetlistItems(setlist.id)).toEqual([])
  })

  it('sessão vencida não apaga nada e avisa', async () => {
    await seedShow()
    await saveSession(SESSION)
    installFakeSyncServer({ status: 401 })
    expect(await runSync()).toBe('expired')
    expect(await database.songs.where('dirty').equals(1).count()).toBe(3)
  })

  it('sem conexão mantém tudo na fila', async () => {
    await seedShow()
    await saveSession(SESSION)
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    expect(await runSync()).toBe('offline')
    expect(await database.songs.where('dirty').equals(1).count()).toBe(3)
  })

  it('atualiza o nome e a foto da conta com o que o servidor manda', async () => {
    await saveSession(SESSION)
    installFakeSyncServer({ account: { username: 'ana', artistName: 'Ana Lima', avatarUrl: '/api/public/users/ana/avatar?v=9' } })
    expect(await runSync()).toBe('synced')
    expect(await readSession()).toEqual({ token: 'token-ana', user: { ...SESSION.user, artistName: 'Ana Lima', avatarUrl: '/api/public/users/ana/avatar?v=9' } })
  })
})
