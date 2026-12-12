import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPublicSong } from './public-song-api'

function stubResponse(status: number, body: unknown = {}) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body }))
}

describe('fetchPublicSong', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('devolve a música pública', async () => {
    stubResponse(200, { song: { id: 'x', title: 'Maré' } })
    expect(await fetchPublicSong('x')).toEqual({ id: 'x', title: 'Maré' })
  })

  it('devolve null quando a música não existe', async () => {
    stubResponse(404)
    expect(await fetchPublicSong('x')).toBeNull()
  })

  it('falha dizendo o código quando o servidor erra', async () => {
    stubResponse(500)
    await expect(fetchPublicSong('x')).rejects.toThrow('O servidor respondeu com erro 500')
  })
})
