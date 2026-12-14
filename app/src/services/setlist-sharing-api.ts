import { readSession } from '../database/meta-repository'
import { buildShareableUrl } from './api-origin'
import { requestApi } from './request-api'
import { SharingRequestError } from './sharing-request-error'

export type MemberRole = 'editor' | 'viewer'

export type InvitePreview = {
  setlistId: string
  setlistName: string
  ownerName: string
  ownerUsername: string
  role: MemberRole
}

export type UserSuggestion = {
  userId: string
  username: string
  artistName: string
  avatarUrl: string | null
}

const SIGNED_OUT_MESSAGE = 'Entre na sua conta para compartilhar repertórios'

async function requestSharingApi(path: string, method: string, body?: unknown) {
  const session = await readSession()
  if (!session) throw new SharingRequestError(SIGNED_OUT_MESSAGE)
  const response = await requestApi(path, { method, body, token: session.token })
  if (response.ok) return response
  const errorBody = await response.json().catch(() => ({}))
  throw new SharingRequestError(errorBody.error ?? 'Não deu para completar agora. Tente de novo em instantes.')
}

export async function createInviteLink(setlistId: string, role: MemberRole) {
  const response = await requestSharingApi(`/api/setlists/${setlistId}/invites`, 'POST', { role })
  return (await response.json()).token as string
}

export async function revokeInviteLinks(setlistId: string) {
  await requestSharingApi(`/api/setlists/${setlistId}/invites`, 'DELETE')
}

export async function addMemberByUsername(setlistId: string, username: string, role: MemberRole) {
  await requestSharingApi(`/api/setlists/${setlistId}/members`, 'POST', { username, role })
}

export async function changeMemberRole(setlistId: string, userId: string, role: MemberRole) {
  await requestSharingApi(`/api/setlists/${setlistId}/members/${userId}`, 'PATCH', { role })
}

export async function removeMember(setlistId: string, userId: string) {
  await requestSharingApi(`/api/setlists/${setlistId}/members/${userId}`, 'DELETE')
}

export async function searchUsers(query: string): Promise<UserSuggestion[]> {
  const response = await requestSharingApi(`/api/users/search?q=${encodeURIComponent(query)}`, 'GET')
  return (await response.json()).users
}

export async function acceptInvite(token: string) {
  const response = await requestSharingApi(`/api/invites/${encodeURIComponent(token)}`, 'POST')
  return (await response.json()).setlistId as string
}

export async function previewInvite(token: string): Promise<InvitePreview | null> {
  const response = await requestApi(`/api/invites/${encodeURIComponent(token)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new SharingRequestError('Não deu para abrir o convite agora. Tente de novo em instantes.')
  return response.json()
}

export function buildInviteUrl(token: string) {
  return buildShareableUrl(`/convite/${token}`)
}
