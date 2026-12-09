import type { PublicProfileLink } from '@cifrando/core'
import { requestApi } from './request-api'

export type PublicProfileSummary = {
  username: string
  artistName: string
  avatarUrl: string | null
  publicSongCount: number
}

export type PublicProfileSong = {
  id: string
  title: string
  artist: string
  originalKey: string
}

export type PublicSongSearchResult = PublicProfileSong & {
  authorName: string
  authorUsername: string
  authorAvatarUrl: string | null
}

export type PublicProfile = {
  username: string
  artistName: string
  avatarUrl: string | null
  links: PublicProfileLink[]
  songs: PublicProfileSong[]
}

function throwUnexpectedStatus(status: number): never {
  throw new Error(`O servidor respondeu com erro ${status}`)
}

export async function searchPublicProfiles(query: string, signal: AbortSignal): Promise<PublicProfileSummary[]> {
  const response = await requestApi(`/api/public/users?q=${encodeURIComponent(query)}`, { signal })
  if (!response.ok) throwUnexpectedStatus(response.status)
  return (await response.json()).users
}

export async function searchPublicSongs(query: string, signal: AbortSignal): Promise<PublicSongSearchResult[]> {
  const response = await requestApi(`/api/public/songs?q=${encodeURIComponent(query)}`, { signal })
  if (!response.ok) throwUnexpectedStatus(response.status)
  return (await response.json()).songs
}

export async function fetchPublicProfile(username: string): Promise<PublicProfile | null> {
  const response = await requestApi(`/api/public/users/${encodeURIComponent(username)}`)
  if (response.status === 404) return null
  if (!response.ok) throwUnexpectedStatus(response.status)
  return (await response.json()).profile
}
