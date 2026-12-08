import { createEmptySyncChanges } from '@cifrando/core'
import type { ColumnMode, SongOrigin, SyncChanges, SyncSetlistItem } from '@cifrando/core'
import { prisma } from '../prisma'

const CURSOR_OVERLAP_MS = 2000

function computeChangedSince(cursor: number | null) {
  if (cursor === null) return new Date(0)
  return new Date(Math.max(0, cursor - CURSOR_OVERLAP_MS))
}

export async function collectSyncChanges(userId: string, cursor: number | null): Promise<SyncChanges> {
  const changedSince = computeChangedSince(cursor)
  const [songs, preferences, setlists, setlistItems] = await Promise.all([
    prisma.librarySong.findMany({ where: { userId, serverUpdatedAt: { gt: changedSince } } }),
    prisma.songPreference.findMany({ where: { userId, serverUpdatedAt: { gt: changedSince } } }),
    prisma.setlist.findMany({ where: { ownerId: userId, serverUpdatedAt: { gt: changedSince } } }),
    prisma.setlistItem.findMany({ where: { setlist: { ownerId: userId }, serverUpdatedAt: { gt: changedSince } } }),
  ])
  const changes = createEmptySyncChanges()
  for (const song of songs) {
    if (song.deletedAt) {
      changes.deletions.push({ entity: 'song', id: song.id, deletedAt: song.deletedAt.getTime() })
      continue
    }
    changes.songs.push({
      id: song.id,
      origin: song.origin as SongOrigin,
      sourceUrl: song.sourceUrl,
      title: song.title,
      artist: song.artist,
      originalKey: song.originalKey,
      content: song.origin === 'import' ? null : song.content,
      forkOfId: song.forkOfId,
      isPublic: song.isPublic,
      savedAt: song.savedAt.getTime(),
      updatedAt: song.updatedAt.getTime(),
    })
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
      updatedAt: preference.updatedAt.getTime(),
    })
  }
  for (const setlist of setlists) {
    if (setlist.deletedAt) {
      changes.deletions.push({ entity: 'setlist', id: setlist.id, deletedAt: setlist.deletedAt.getTime() })
      continue
    }
    changes.setlists.push({
      id: setlist.id,
      name: setlist.name,
      eventDate: setlist.eventDate,
      notes: setlist.notes,
      createdAt: setlist.createdAt.getTime(),
      updatedAt: setlist.updatedAt.getTime(),
    })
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
      updatedAt: item.updatedAt.getTime(),
    })
  }
  return changes
}
