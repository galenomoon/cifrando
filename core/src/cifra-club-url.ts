export const CIFRA_CLUB_ORIGIN = 'https://www.cifraclub.com.br/'

export type CifraClubPath = {
  artistSlug: string
  songSlug: string
}

export function buildCifraClubUrl(artistSlug: string, songSlug: string): string {
  return `${CIFRA_CLUB_ORIGIN}${artistSlug}/${songSlug}/`
}

export function parseCifraClubPath(url: string): CifraClubPath | null {
  if (!url.startsWith(CIFRA_CLUB_ORIGIN)) return null
  const [artistSlug, songSlug] = url.slice(CIFRA_CLUB_ORIGIN.length).split('/').filter(Boolean)
  if (!songSlug) return null
  return { artistSlug, songSlug }
}
