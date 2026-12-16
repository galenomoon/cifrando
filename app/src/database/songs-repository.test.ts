import { beforeEach, describe, expect, it } from 'vitest'
import { database } from './cifrando-database'
import { readPreference, updatePreference } from './preferences-repository'
import { deleteSong, findSongById, listSongsByTitle, saveImportedSong } from './songs-repository'

const AQUARELA = {
  sourceUrl: 'https://www.cifraclub.com.br/toquinho/aquarela/',
  title: 'Aquarela',
  artist: 'Toquinho',
  originalKey: 'G',
  content: 'G  D\nNuma folha qualquer',
}

describe('songs repository', () => {
  beforeEach(async () => {
    await database.delete()
    await database.open()
  })

  it('salva uma música importada', async () => {
    const song = await saveImportedSong(AQUARELA)
    expect(await findSongById(song.id)).toMatchObject({ ...AQUARELA, origin: 'import' })
  })

  it('não duplica a mesma música do Cifra Club', async () => {
    const first = await saveImportedSong(AQUARELA)
    const second = await saveImportedSong(AQUARELA)
    expect(second.id).toBe(first.id)
    expect(await database.songs.count()).toBe(1)
  })

  it('leva as preferências da prévia para a música salva', async () => {
    await updatePreference(AQUARELA.sourceUrl, { transposeOffset: 2, columns: 'two' })
    const song = await saveImportedSong(AQUARELA)
    expect(await readPreference(song.id)).toMatchObject({ transposeOffset: 2, columns: 'two' })
    expect(await database.preferences.get(AQUARELA.sourceUrl)).toBeUndefined()
  })

  it('lista por título', async () => {
    await saveImportedSong({ ...AQUARELA, sourceUrl: 'https://www.cifraclub.com.br/x/z/', title: 'Zelão' })
    await saveImportedSong(AQUARELA)
    expect((await listSongsByTitle()).map(song => song.title)).toEqual(['Aquarela', 'Zelão'])
  })

  it('remove a música e as preferências dela', async () => {
    const song = await saveImportedSong(AQUARELA)
    await updatePreference(song.id, { capo: 2 })
    await deleteSong(song.id)
    expect(await findSongById(song.id)).toBeUndefined()
    expect(await database.preferences.get(song.id)).toBeUndefined()
  })
})

describe('preferences repository', () => {
  beforeEach(async () => {
    await database.delete()
    await database.open()
  })

  it('devolve o padrão quando não há preferência', async () => {
    expect(await readPreference('qualquer')).toEqual({
      songId: 'qualquer',
      transposeOffset: 0,
      capo: 0,
      fontSize: 15,
      columns: 'one',
      simplify: false,
      scrollSpeed: 1,
      tempo: 0,
      beatsPerBar: 4,
      updatedAt: 0,
      dirty: 0,
    })
  })

  it('atualiza só o que mudou', async () => {
    await updatePreference('musica', { capo: 3 })
    await updatePreference('musica', { fontSize: 20 })
    expect(await readPreference('musica')).toMatchObject({ capo: 3, fontSize: 20 })
  })
})

describe('atualização relativa de preferência', () => {
  beforeEach(async () => {
    await database.delete()
    await database.open()
  })

  it('não perde toques rápidos seguidos', async () => {
    await Promise.all([
      updatePreference('musica', current => ({ transposeOffset: current.transposeOffset + 1 })),
      updatePreference('musica', current => ({ transposeOffset: current.transposeOffset + 1 })),
      updatePreference('musica', current => ({ transposeOffset: current.transposeOffset + 1 })),
    ])
    expect(await readPreference('musica')).toMatchObject({ transposeOffset: 3 })
  })
})
