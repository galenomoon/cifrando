import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { listSavedSourceUrls, searchLibrary } from './search-library'

describe('busca na biblioteca', () => {
  beforeEach(resetDatabase)

  it('busca vazia não devolve nada', async () => {
    await seedSong('Asa Branca')
    expect(await searchLibrary('   ')).toEqual([])
  })

  it('acha por título, artista ou letra sem ligar para acento', async () => {
    const song = await seedSong('Coração', 'G', 'G  D\nsertão')
    await seedSong('Outra')
    expect((await searchLibrary('coracao')).map(found => found.id)).toEqual([song.id])
    expect((await searchLibrary('SERTAO')).map(found => found.id)).toEqual([song.id])
  })

  it('lista os endereços do Cifra Club já salvos', async () => {
    const song = await seedSong('Salva')
    expect(await listSavedSourceUrls()).toEqual(new Set([song.sourceUrl]))
  })
})
