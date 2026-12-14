import type { SetlistRole } from '@cifrando/core'
import { database } from '../database/cifrando-database'
import { saveSession } from '../database/meta-repository'

export const ANA_SESSION = { token: 'token-bruno', user: { id: 'bruno', email: 'bruno@exemplo.com', username: 'bruno', artistName: 'Bruno Souza' } }

const MEMBERS = [
  { userId: 'ana', username: 'ana', artistName: 'Ana Lima', role: 'owner' as const },
  { userId: 'bruno', username: 'bruno', artistName: 'Bruno Souza', role: 'viewer' as const },
]

export async function seedSharedSetlist(myRole: SetlistRole) {
  await saveSession(ANA_SESSION)
  await database.sharedSongs.add({
    id: 'luar', sourceUrl: null, title: 'Luar de Quintal', artist: 'Ana Lima', originalKey: 'D', content: 'D  G\nAcendi a luz do quintal',
    origin: 'own', forkOfId: null, visibility: 'private', mediaLinks: [], authorUsername: null, needsContent: 0, savedAt: 1, updatedAt: 1, dirty: 0,
  })
  await database.setlists.add({
    id: 'sarau', name: 'Sarau de dezembro', eventDate: null, notes: '', createdAt: 1, updatedAt: 1, dirty: 0,
    role: myRole, members: MEMBERS.map(member => (member.userId === 'bruno' ? { ...member, role: myRole } : member)),
  })
  await database.setlistItems.add({
    id: 'item-luar', setlistId: 'sarau', position: 'V', kind: 'song', songId: 'luar', label: '', note: 'Ana na voz', transposeOverride: 2, addedById: 'ana', updatedAt: 1, dirty: 0,
  })
}
