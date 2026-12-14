import { buildShareableUrl } from './api-origin'
import { requestApi } from './request-api'
import { requestSharingApi } from './request-sharing-api'
import type { UserSuggestion } from './setlist-sharing-api'
import { SharingRequestError } from './sharing-request-error'

export type SongInvitePreview = {
  songId: string
  songTitle: string
  authorName: string
  authorUsername: string
}

export async function listSongViewers(songId: string): Promise<UserSuggestion[]> {
  const response = await requestSharingApi(`/api/songs/${songId}/viewers`, 'GET')
  return (await response.json()).viewers
}

export async function addSongViewer(songId: string, username: string) {
  await requestSharingApi(`/api/songs/${songId}/viewers`, 'POST', { username })
}

export async function removeSongViewer(songId: string, userId: string) {
  await requestSharingApi(`/api/songs/${songId}/viewers/${userId}`, 'DELETE')
}

export async function createSongInviteLink(songId: string) {
  const response = await requestSharingApi(`/api/songs/${songId}/invites`, 'POST')
  return buildShareableUrl(`/convite-musica/${(await response.json()).token}`)
}

export async function revokeSongInviteLinks(songId: string) {
  await requestSharingApi(`/api/songs/${songId}/invites`, 'DELETE')
}

export async function previewSongInvite(token: string): Promise<SongInvitePreview | null> {
  const response = await requestApi(`/api/song-invites/${encodeURIComponent(token)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new SharingRequestError('Não deu para abrir o convite agora. Tente de novo em instantes.')
  return response.json()
}

export async function acceptSongInvite(token: string) {
  const response = await requestSharingApi(`/api/song-invites/${encodeURIComponent(token)}`, 'POST')
  return (await response.json()).songId as string
}
