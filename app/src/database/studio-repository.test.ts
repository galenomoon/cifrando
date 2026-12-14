import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { database } from './cifrando-database'
import { readPreference, updatePreference } from './preferences-repository'
import {
  createComposition,
  createFork,
  findForkOf,
  listSongVersions,
  restoreSongVersion,
  setSongVisibility,
  snapshotSongVersion,
  updateSongDraft,
} from './studio-repository'

describe('estúdio', () => {
  beforeEach(resetDatabase)

  it('editar uma importada cria a sua versão e mantém a original', async () => {
    const original = await seedSong('Aquarela', 'G', 'G  D\noriginal')
    await updatePreference(original.id, { transposeOffset: 2, capo: 1 })
    const fork = await createFork(original.id)
    await updateSongDraft(fork.id, { content: 'G  D\nminha versão' })
    expect(await database.songs.get(original.id)).toMatchObject({ content: 'G  D\noriginal', origin: 'import' })
    expect(await database.songs.get(fork.id)).toMatchObject({ content: 'G  D\nminha versão', origin: 'fork', forkOfId: original.id, sourceUrl: null, dirty: 1 })
    expect(await readPreference(fork.id)).toMatchObject({ transposeOffset: 2, capo: 1 })
    expect(await findForkOf(original.id)).toMatchObject({ id: fork.id })
  })

  it('editar de novo reaproveita a mesma versão', async () => {
    const original = await seedSong('Aquarela')
    const first = await createFork(original.id)
    const second = await createFork(original.id)
    expect(second.id).toBe(first.id)
  })

  it('não cria versão de música que saiu da biblioteca', async () => {
    await expect(createFork('nada')).rejects.toThrow('A música original não está mais na biblioteca')
  })

  it('cria composição com o nome artístico', async () => {
    const composition = await createComposition('Ana Lima')
    expect(composition).toMatchObject({ origin: 'own', artist: 'Ana Lima', title: 'Sem título', dirty: 1 })
  })

  it('só composição própria pode ficar pública', async () => {
    const composition = await createComposition('Ana')
    const fork = await createFork((await seedSong('Aquarela')).id)
    await setSongVisibility(composition.id, 'unlisted')
    await setSongVisibility(fork.id, 'public')
    await setSongVisibility('nada', 'public')
    expect((await database.songs.get(composition.id))?.visibility).toBe('unlisted')
    expect((await database.songs.get(fork.id))?.visibility).toBe('private')
  })

  it('guarda retratos sem repetir e restaurar não apaga nada', async () => {
    const composition = await createComposition('Ana')
    await snapshotSongVersion(composition.id, 'session')
    await snapshotSongVersion(composition.id, 'session')
    await snapshotSongVersion('nada', 'session')
    await updateSongDraft(composition.id, { content: 'texto novo' })
    const [firstVersion] = await listSongVersions(composition.id)
    await restoreSongVersion(firstVersion.id!)
    await restoreSongVersion(999)
    expect((await database.songs.get(composition.id))?.content).toBe(composition.content)
    expect((await listSongVersions(composition.id)).map(version => version.reason)).toEqual(['restore', 'session'])
    expect((await listSongVersions(composition.id))[0].content).toBe('texto novo')
  })
})
