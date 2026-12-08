import { NextRequest } from 'next/server'
import { GET as readInvite, POST as acceptInvite } from '@/app/api/invites/[token]/route'
import { DELETE as revokeInvites, POST as createInvite } from '@/app/api/setlists/[setlistId]/invites/route'
import { DELETE as removeMember, PATCH as changeMemberRole } from '@/app/api/setlists/[setlistId]/members/[userId]/route'
import { POST as addMember } from '@/app/api/setlists/[setlistId]/members/route'
import { GET as searchUsers } from '@/app/api/users/search/route'
import { buildAuthorizedRequest, buildJsonRequest } from './requests'

export async function createInviteLink(token: string, setlistId: string, role: string) {
  const response = await createInvite(buildJsonRequest(`/api/setlists/${setlistId}/invites`, { role }, token), { params: Promise.resolve({ setlistId }) })
  return { status: response.status, body: await response.json() }
}

export async function revokeInviteLinks(token: string, setlistId: string) {
  return revokeInvites(buildAuthorizedRequest(`/api/setlists/${setlistId}/invites`, token, 'DELETE'), { params: Promise.resolve({ setlistId }) })
}

export async function previewInvite(inviteToken: string) {
  const response = await readInvite(new NextRequest(`http://localhost/api/invites/${inviteToken}`), { params: Promise.resolve({ token: inviteToken }) })
  return { status: response.status, body: await response.json() }
}

export async function acceptInviteLink(token: string, inviteToken: string) {
  const response = await acceptInvite(buildAuthorizedRequest(`/api/invites/${inviteToken}`, token, 'POST'), { params: Promise.resolve({ token: inviteToken }) })
  return { status: response.status, body: await response.json() }
}

export async function addMemberByUsername(token: string, setlistId: string, username: string, role: string) {
  const response = await addMember(buildJsonRequest(`/api/setlists/${setlistId}/members`, { username, role }, token), { params: Promise.resolve({ setlistId }) })
  return { status: response.status, body: await response.json() }
}

export async function changeRole(token: string, setlistId: string, userId: string, role: string) {
  return changeMemberRole(buildJsonRequest(`/api/setlists/${setlistId}/members/${userId}`, { role }, token, 'PATCH'), { params: Promise.resolve({ setlistId, userId }) })
}

export async function removeFromSetlist(token: string, setlistId: string, userId: string) {
  return removeMember(buildAuthorizedRequest(`/api/setlists/${setlistId}/members/${userId}`, token, 'DELETE'), { params: Promise.resolve({ setlistId, userId }) })
}

export async function searchUsersByName(token: string, query: string) {
  const response = await searchUsers(buildAuthorizedRequest(`/api/users/search?q=${encodeURIComponent(query)}`, token))
  return (await response.json()).users as { userId: string; username: string }[]
}
