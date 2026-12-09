import { vi } from 'vitest'

export const AQUARELA_URL = 'https://www.cifraclub.com.br/toquinho/aquarela/'

export const AQUARELA_SONG = {
  title: 'Aquarela',
  artist: 'Toquinho',
  key: 'G',
  content: '[Intro]\nG  C\n\n[Verso]\nAm        G\nNuma folha qualquer',
}

const AQUARELA_SEARCH_DOC = { txt: 'Aquarela', art: 'Toquinho', dns: 'toquinho', url: 'aquarela', imgm: '' }

function respondWithJson(body: unknown) {
  return Promise.resolve({ ok: true, status: 200, json: async () => body })
}

export function mockCifraClubOnline() {
  const fetchMock = vi.fn((url: string) => {
    if (url.startsWith('/api/search/cifra-club')) return respondWithJson({ docs: [AQUARELA_SEARCH_DOC] })
    if (url.startsWith('/api/public/users')) return respondWithJson({ users: [] })
    if (url.startsWith('/api/public/songs')) return respondWithJson({ songs: [] })
    return respondWithJson(AQUARELA_SONG)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function mockCifraClubOffline() {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
}
