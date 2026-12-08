import { afterEach, describe, expect, it, vi } from 'vitest'
import { importCifraClubSong, searchCifraClub } from './cifra-club-api'
import { OfflineError } from './offline-error'

function mockFetchResponse(body: unknown, status = 200) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body }))
}

describe('cifra club api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('converte os resultados da busca', async () => {
    mockFetchResponse({ docs: [{ txt: 'Aquarela', art: 'Toquinho', dns: 'toquinho', url: 'aquarela', imgm: 'img.jpg' }] })
    expect(await searchCifraClub('aquarela')).toEqual([
      { title: 'Aquarela', artist: 'Toquinho', artistSlug: 'toquinho', songSlug: 'aquarela', imageUrl: 'img.jpg' },
    ])
    expect(fetch).toHaveBeenCalledWith('/api/search/cifra-club?q=aquarela', { signal: undefined })
  })

  it('importa uma música pela URL', async () => {
    mockFetchResponse({ title: 'Aquarela', artist: 'Toquinho', key: 'G', content: 'G' })
    expect(await importCifraClubSong('https://www.cifraclub.com.br/toquinho/aquarela/')).toMatchObject({ key: 'G' })
  })

  it('avisa que está offline quando a rede falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(searchCifraClub('x')).rejects.toBeInstanceOf(OfflineError)
  })

  it('avisa que está offline sem nem tentar quando o navegador já sabe', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    vi.stubGlobal('fetch', vi.fn())
    await expect(searchCifraClub('x')).rejects.toBeInstanceOf(OfflineError)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('repassa o cancelamento sem tratar como offline', async () => {
    const controller = new AbortController()
    controller.abort()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('aborted', 'AbortError')))
    await expect(searchCifraClub('x', controller.signal)).rejects.toHaveProperty('name', 'AbortError')
  })

  it('explica quando o Cifra Club responde com erro', async () => {
    mockFetchResponse({}, 502)
    await expect(searchCifraClub('x')).rejects.toThrow('O Cifra Club respondeu com erro 502')
  })
})
