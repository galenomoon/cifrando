import { createEmptySyncChanges, isSongVisibility } from '@cifrando/core'
import type { BeatsPerBar, ColumnMode, SetlistRole, SongOrigin, SyncChanges, SyncSetlistItem, SyncSetlistMember, SyncSong } from '@cifrando/core'
import type { LibrarySong } from '@/app/generated/prisma/client'
import { prisma } from '../prisma'

const CURSOR_OVERLAP_MS = 2000

function computeChangedSince(cursor: number | null) {
  if (cursor === null) return new Date(0)
  return new Date(Math.max(0, cursor - CURSOR_OVERLAP_MS))
}

function convertSong(song: LibrarySong): SyncSong {
  return {
    id: song.id,
    origin: song.origin as SongOrigin,
    sourceUrl: song.sourceUrl,
    title: song.title,
    artist: song.artist,
    originalKey: song.originalKey,
    content: song.origin === 'import' ? null : song.content,
    forkOfId: song.forkOfId,
    isPublic: song.visibility === 'public',
    visibility: isSongVisibility(song.visibility) ? song.visibility : 'private',
    mediaLinks: song.mediaLinks,
    savedAt: song.savedAt.getTime(),
    updatedAt: song.updatedAt.getTime(),
  }
}

async function collectMembership(userId: string, changedSince: Date) {
  const memberships = await prisma.setlistMember.findMany({ where: { userId } })
  return {
    activeSetlistIds: memberships.filter(membership => !membership.removedAt).map(membership => membership.setlistId),
    freshSetlistIds: new Set(memberships.filter(membership => !membership.removedAt && membership.serverUpdatedAt > changedSince).map(membership => membership.setlistId)),
    removedSetlists: memberships.filter(membership => membership.removedAt && membership.serverUpdatedAt > changedSince),
  }
}

async function describeSetlistMembers(setlistIds: string[]) {
  const [setlists, memberships] = await Promise.all([
    prisma.setlist.findMany({ where: { id: { in: setlistIds } }, select: { id: true, owner: { select: { id: true, username: true, artistName: true } } } }),
    prisma.setlistMember.findMany({
      where: { setlistId: { in: setlistIds }, removedAt: null },
      orderBy: { joinedAt: 'asc' },
      include: { user: { select: { id: true, username: true, artistName: true } } },
    }),
  ])
  const membersBySetlistId = new Map<string, SyncSetlistMember[]>()
  for (const setlist of setlists) {
    membersBySetlistId.set(setlist.id, [{ userId: setlist.owner.id, username: setlist.owner.username, artistName: setlist.owner.artistName, role: 'owner' }])
  }
  for (const membership of memberships) {
    membersBySetlistId.get(membership.setlistId)?.push({
      userId: membership.user.id,
      username: membership.user.username,
      artistName: membership.user.artistName,
      role: membership.role as SetlistRole,
    })
  }
  return membersBySetlistId
}

async function collectCoauthoredSongs(userId: string, changedSince: Date, changes: SyncChanges) {
  const grants = await prisma.songViewer.findMany({ where: { userId }, include: { song: { include: { user: { select: { username: true } } } } } })
  for (const grant of grants) {
    const hasChanged = grant.serverUpdatedAt > changedSince || grant.song.serverUpdatedAt > changedSince
    if (!hasChanged) continue
    const canEdit = grant.role === 'editor' && !grant.removedAt && !grant.song.deletedAt
    if (!canEdit) {
      changes.deletions.push({ entity: 'song', id: grant.songId, deletedAt: Math.max(grant.serverUpdatedAt.getTime(), grant.song.serverUpdatedAt.getTime()) })
      continue
    }
    changes.songs.push({ ...convertSong(grant.song), authorUsername: grant.song.user.username })
  }
}

export async function collectSyncChanges(userId: string, cursor: number | null): Promise<SyncChanges> {
  const changedSince = computeChangedSince(cursor)
  const membership = await collectMembership(userId, changedSince)
  const ownedSetlistIds = (await prisma.setlist.findMany({ where: { ownerId: userId }, select: { id: true } })).map(setlist => setlist.id)
  const accessibleSetlistIds = [...ownedSetlistIds, ...membership.activeSetlistIds]
  const freshSetlistIds = [...membership.freshSetlistIds]

  const [songs, preferences, songNotes, setlists, setlistItems] = await Promise.all([
    prisma.librarySong.findMany({ where: { userId, serverUpdatedAt: { gt: changedSince } } }),
    prisma.songPreference.findMany({ where: { userId, serverUpdatedAt: { gt: changedSince } } }),
    prisma.songNote.findMany({ where: { userId, serverUpdatedAt: { gt: changedSince } } }),
    prisma.setlist.findMany({ where: { id: { in: accessibleSetlistIds }, OR: [{ serverUpdatedAt: { gt: changedSince } }, { id: { in: freshSetlistIds } }] } }),
    prisma.setlistItem.findMany({ where: { setlistId: { in: accessibleSetlistIds }, OR: [{ serverUpdatedAt: { gt: changedSince } }, { setlistId: { in: freshSetlistIds } }] } }),
  ])

  const changes = createEmptySyncChanges()
  for (const song of songs) {
    if (song.deletedAt) {
      changes.deletions.push({ entity: 'song', id: song.id, deletedAt: song.deletedAt.getTime() })
      continue
    }
    changes.songs.push(convertSong(song))
  }
  for (const preference of preferences) {
    if (preference.deletedAt) {
      changes.deletions.push({ entity: 'preference', id: preference.songId, deletedAt: preference.deletedAt.getTime() })
      continue
    }
    changes.preferences.push({
      songId: preference.songId,
      transposeOffset: preference.transposeOffset,
      capo: preference.capo,
      fontSize: preference.fontSize,
      columns: preference.columns as ColumnMode,
      simplify: preference.simplify,
      scrollSpeed: preference.scrollSpeed,
      tempo: preference.tempo,
      beatsPerBar: preference.beatsPerBar as BeatsPerBar,
      updatedAt: preference.updatedAt.getTime(),
    })
  }

  for (const note of songNotes) changes.songNotes.push({ songId: note.songId, content: note.content, updatedAt: note.updatedAt.getTime() })

  const membersBySetlistId = await describeSetlistMembers(setlists.map(setlist => setlist.id))
  for (const setlist of setlists) {
    if (setlist.deletedAt) {
      changes.deletions.push({ entity: 'setlist', id: setlist.id, deletedAt: setlist.deletedAt.getTime() })
      continue
    }
    const members = membersBySetlistId.get(setlist.id) ?? []
    changes.setlists.push({
      id: setlist.id,
      name: setlist.name,
      eventDate: setlist.eventDate,
      notes: setlist.notes,
      createdAt: setlist.createdAt.getTime(),
      updatedAt: setlist.updatedAt.getTime(),
      role: members.find(member => member.userId === userId)?.role ?? 'viewer',
      members,
    })
  }
  for (const removed of membership.removedSetlists) {
    changes.deletions.push({ entity: 'setlist', id: removed.setlistId, deletedAt: removed.serverUpdatedAt.getTime() })
  }

  for (const item of setlistItems) {
    if (item.deletedAt) {
      changes.deletions.push({ entity: 'setlistItem', id: item.id, deletedAt: item.deletedAt.getTime() })
      continue
    }
    changes.setlistItems.push({
      id: item.id,
      setlistId: item.setlistId,
      position: item.position,
      kind: item.kind as SyncSetlistItem['kind'],
      songId: item.songId,
      label: item.label,
      note: item.note,
      transposeOverride: item.transposeOverride,
      addedById: item.addedById,
      updatedAt: item.updatedAt.getTime(),
    })
  }

  await collectCoauthoredSongs(userId, changedSince, changes)

  const returnedSongIds = new Set(changes.setlistItems.flatMap(item => (item.songId ? [item.songId] : [])))
  const referencedSongIds = (
    await prisma.setlistItem.findMany({ where: { setlistId: { in: accessibleSetlistIds }, deletedAt: null, songId: { not: null } }, select: { songId: true } })
  ).flatMap(item => (item.songId ? [item.songId] : []))
  const setlistSongs = await prisma.librarySong.findMany({
    where: {
      id: { in: [...new Set(referencedSongIds)] },
      userId: { not: userId },
      deletedAt: null,
      OR: [{ serverUpdatedAt: { gt: changedSince } }, { id: { in: [...returnedSongIds] } }],
    },
  })
  changes.setlistSongs = setlistSongs.map(convertSong)
  return changes
}
