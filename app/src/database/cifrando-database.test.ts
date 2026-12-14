import Dexie from 'dexie'
import { afterEach, describe, expect, it } from 'vitest'
import { createCifrandoDatabase } from './cifrando-database'

const VERSION_TWO_STORES = {
  songs: 'id, &sourceUrl, title, savedAt',
  preferences: 'songId',
  setlists: 'id, updatedAt',
  setlistItems: 'id, setlistId, songId, [setlistId+position]',
}

const VERSION_SIX_STORES = {
  songs: 'id, &sourceUrl, title, savedAt, dirty, needsContent',
  preferences: 'songId, dirty',
  setlists: 'id, updatedAt, dirty',
  setlistItems: 'id, setlistId, songId, [setlistId+position], dirty',
  deletions: '[entity+id]',
  meta: 'key',
  songVersions: '++id, songId, createdAt',
  sharedSongs: 'id, needsContent',
  history: 'key, openedAt',
  songNotes: 'songId, dirty',
}

const openedDatabases: Dexie[] = []

async function createLegacyDatabase(name: string, version: number, stores: Record<string, string>) {
  const legacy = new Dexie(name)
  legacy.version(version).stores(stores)
  await legacy.open()
  return legacy
}

async function upgradeToCurrentVersion(legacy: Dexie) {
  legacy.close()
  const upgraded = createCifrandoDatabase(legacy.name)
  await upgraded.open()
  openedDatabases.push(upgraded)
  return upgraded
}

describe('migrações do banco local', () => {
  afterEach(async () => {
    await Promise.all(openedDatabases.splice(0).map(opened => opened.delete()))
  })

  it('banco da versão 2 ganha rastreamento de sync, papel nos repertórios e colunas sem "auto"', async () => {
    const legacy = await createLegacyDatabase('migracao-v2', 2, VERSION_TWO_STORES)
    await legacy.table('songs').bulkAdd([
      { id: 'antiga', sourceUrl: 'https://cifra/antiga', title: 'Antiga', savedAt: 1 },
      { id: 'versionada', sourceUrl: 'https://cifra/versionada', title: 'Versionada', savedAt: 1, updatedAt: 5, forkOfId: 'antiga', isPublic: true },
    ])
    await legacy.table('preferences').bulkAdd([
      { songId: 'antiga', columns: 'auto', updatedAt: 1 },
      { songId: 'versionada', columns: 'two', updatedAt: 3 },
    ])
    await legacy.table('setlists').bulkAdd([
      { id: 'sem-papel', name: 'Sem papel', updatedAt: 1 },
      { id: 'com-papel', name: 'Com papel', updatedAt: 1, role: 'viewer', members: [{ userId: 'ana' }] },
    ])
    await legacy.table('setlistItems').bulkAdd([
      { id: 'item-sem-autor', setlistId: 'sem-papel', songId: 'antiga', position: 'a' },
      { id: 'item-com-autor', setlistId: 'com-papel', songId: 'versionada', position: 'a', addedById: 'ana' },
    ])
    const upgraded = await upgradeToCurrentVersion(legacy)
    expect(await upgraded.songs.get('antiga')).toMatchObject({ dirty: 1, forkOfId: null, needsContent: 0, visibility: 'private', updatedAt: expect.any(Number) })
    expect(await upgraded.songs.get('versionada')).toMatchObject({ dirty: 1, updatedAt: 5, forkOfId: 'antiga', visibility: 'public' })
    expect(await upgraded.preferences.get('antiga')).toMatchObject({ columns: 'one', dirty: 1 })
    expect(await upgraded.preferences.get('versionada')).toMatchObject({ columns: 'two', updatedAt: 3 })
    expect(await upgraded.setlists.get('sem-papel')).toMatchObject({ role: 'owner', members: [], dirty: 1 })
    expect(await upgraded.setlists.get('com-papel')).toMatchObject({ role: 'viewer', members: [{ userId: 'ana' }] })
    expect(await upgraded.setlistItems.get('item-sem-autor')).toMatchObject({ addedById: null, dirty: 1 })
    expect(await upgraded.setlistItems.get('item-com-autor')).toMatchObject({ addedById: 'ana' })
  })

  it('preferência em "auto" sem data de alteração vira uma coluna e fica pendente de envio', async () => {
    const legacy = await createLegacyDatabase('migracao-v6', 6, VERSION_SIX_STORES)
    await legacy.table('preferences').add({ songId: 'sem-data', columns: 'auto', dirty: 0 })
    const upgraded = await upgradeToCurrentVersion(legacy)
    const preference = await upgraded.preferences.get('sem-data')
    expect(preference).toMatchObject({ columns: 'one', dirty: 1 })
    expect(preference?.updatedAt).toBeGreaterThan(0)
  })
})
