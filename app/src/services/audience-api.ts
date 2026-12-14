import { requestApi } from './request-api'

export type AudienceItem = { id: string; kind: 'break'; label: string } | { id: string; kind: 'song'; title: string; artist: string; lyrics: string }

export type AudienceSetlist = {
  name: string
  eventDate: string | null
  items: AudienceItem[]
}

export async function fetchAudienceSetlist(token: string): Promise<AudienceSetlist | null> {
  const response = await requestApi(`/api/public/audience/${encodeURIComponent(token)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`O servidor respondeu com erro ${response.status}`)
  return (await response.json()).setlist
}
