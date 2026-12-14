import { requestApi } from './request-api'

export type PublicSong = {
  id: string
  title: string
  artist: string
  originalKey: string
  content: string
  mediaLinks: string[]
  authorName: string
  authorUsername: string
  authorAvatarUrl: string | null
}

export async function fetchPublicSong(songId: string): Promise<PublicSong | null> {
  const response = await requestApi(`/api/public/songs/${encodeURIComponent(songId)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`O servidor respondeu com erro ${response.status}`)
  return (await response.json()).song
}
