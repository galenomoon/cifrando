import type { SetlistRole } from '@cifrando/core'
import type { Prisma } from '@/app/generated/prisma/client'
import { prisma } from '../prisma'

type DatabaseClient = Prisma.TransactionClient | typeof prisma

export async function readSetlistRoles(client: DatabaseClient, userId: string, setlistIds: string[]): Promise<Map<string, SetlistRole>> {
  const [ownedSetlists, memberships] = await Promise.all([
    client.setlist.findMany({ where: { id: { in: setlistIds }, ownerId: userId }, select: { id: true } }),
    client.setlistMember.findMany({ where: { setlistId: { in: setlistIds }, userId, removedAt: null }, select: { setlistId: true, role: true } }),
  ])
  const roles = new Map<string, SetlistRole>(memberships.map(membership => [membership.setlistId, membership.role as SetlistRole]))
  ownedSetlists.forEach(setlist => roles.set(setlist.id, 'owner'))
  return roles
}

export async function readSetlistRole(client: DatabaseClient, userId: string, setlistId: string): Promise<SetlistRole | null> {
  return (await readSetlistRoles(client, userId, [setlistId])).get(setlistId) ?? null
}

export async function listAccessibleSetlistIds(userId: string) {
  const [ownedSetlists, memberships] = await Promise.all([
    prisma.setlist.findMany({ where: { ownerId: userId }, select: { id: true } }),
    prisma.setlistMember.findMany({ where: { userId, removedAt: null }, select: { setlistId: true } }),
  ])
  return [...new Set([...ownedSetlists.map(setlist => setlist.id), ...memberships.map(membership => membership.setlistId)])]
}

export function touchSetlist(client: DatabaseClient, setlistId: string) {
  return client.setlist.update({ where: { id: setlistId }, data: { serverUpdatedAt: new Date() } })
}
