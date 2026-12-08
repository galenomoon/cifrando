import { buildApiUrl } from './api-origin'
import { OfflineError } from './offline-error'

export type CifraClubSearchResult = {
  title: string
  artist: string
  artistSlug: string
  songSlug: string
  imageUrl: string
}

export type CifraClubSong = {
  title: string
  artist: string
  key: string
  content: string
}

type SearchResponseDocument = {
  txt: string
  art: string
  dns: string
  url: string
  imgm: string
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  if (!navigator.onLine) throw new OfflineError()
  const response = await fetch(url, { signal }).catch((error: unknown) => {
    if (signal?.aborted) throw error
    throw new OfflineError()
  })
  if (!response.ok) throw new Error(`O Cifra Club respondeu com erro ${response.status}`)
  return response.json() as Promise<T>
}

export async function searchCifraClub(query: string, signal?: AbortSignal): Promise<CifraClubSearchResult[]> {
  const params = new URLSearchParams({ q: query })
  const body = await fetchJson<{ docs: SearchResponseDocument[] }>(buildApiUrl(`/api/search/cifra-club?${params}`), signal)
  return body.docs.map(document => ({
    title: document.txt,
    artist: document.art,
    artistSlug: document.dns,
    songSlug: document.url,
    imageUrl: document.imgm,
  }))
}

export function importCifraClubSong(url: string, signal?: AbortSignal): Promise<CifraClubSong> {
  const params = new URLSearchParams({ url })
  return fetchJson<CifraClubSong>(buildApiUrl(`/api/import/cifra-club?${params}`), signal)
}
