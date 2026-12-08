import { canPublishSong, isIncomingNewer, stripImportedContent } from '@cifrando/core'
import type { SyncChanges, SyncDeletion } from '@cifrando/core'
import type { Prisma } from '@/app/generated/prisma/client'
import { prisma } from '../prisma'
import { indexById, readRecordVersion } from './record-version'

type Transaction = Prisma.TransactionClient

async function applySongs(transaction: Transaction, userId: string, songs: SyncChanges['songs']) {
  const existingById = indexById(await transaction.librarySong.findMany({ where: { id: { in: songs.map(song => song.id) } } }))
  for (const incomingSong of songs) {
    const existing = existingById.get(incomingSong.id)
    if (existing && existing.userId !== userId) continue
    if (!isIncomingNewer(incomingSong.updatedAt, readRecordVersion(existing))) continue
    const song = stripImportedContent(incomingSong)
    const data = {
      origin: song.origin,
      sourceUrl: song.sourceUrl,
      title: song.title,
      artist: song.artist,
      originalKey: song.originalKey,
      content: song.content,
      forkOfId: song.forkOfId,
      isPublic: song.isPublic && canPublishSong(song.origin),
      savedAt: new Date(song.savedAt),
      updatedAt: new Date(song.updatedAt),
      deletedAt: null,
    }
    await transaction.librarySong.upsert({ where: { id: song.id }, create: { id: song.id, userId, ...data }, update: data })
  }
}

async function applyPreferences(transaction: Transaction, userId: string, preferences: SyncChanges['preferences']) {
  const existingPreferences = await transaction.songPreference.findMany({ where: { userId, songId: { in: preferences.map(preference => preference.songId) } } })
  const existingBySongId = new Map(existingPreferences.map(preference => [preference.songId, preference]))
  for (const preference of preferences) {
    if (!isIncomingNewer(preference.updatedAt, readRecordVersion(existingBySongId.get(preference.songId)))) continue
    const data = {
      transposeOffset: preference.transposeOffset,
      capo: preference.capo,
      fontSize: preference.fontSize,
      columns: preference.columns,
      simplify: preference.simplify,
      scrollSpeed: preference.scrollSpeed,
      updatedAt: new Date(preference.updatedAt),
      deletedAt: null,
    }
    await transaction.songPreference.upsert({
      where: { userId_songId: { userId, songId: preference.songId } },
      create: { userId, songId: preference.songId, ...data },
      update: data,
    })
  }
}

async function applySetlists(transaction: Transaction, userId: string, setlists: SyncChanges['setlists']) {
  const existingById = indexById(await transaction.setlist.findMany({ where: { id: { in: setlists.map(setlist => setlist.id) } } }))
  for (const setlist of setlists) {
    const existing = existingById.get(setlist.id)
    if (existing && existing.ownerId !== userId) continue
    if (!isIncomingNewer(setlist.updatedAt, readRecordVersion(existing))) continue
    const data = {
      name: setlist.name,
      eventDate: setlist.eventDate,
      notes: setlist.notes,
      createdAt: new Date(setlist.createdAt),
      updatedAt: new Date(setlist.updatedAt),
      deletedAt: null,
    }
    await transaction.setlist.upsert({ where: { id: setlist.id }, create: { id: setlist.id, ownerId: userId, ...data }, update: data })
  }
}

async function applySetlistItems(transaction: Transaction, userId: string, items: SyncChanges['setlistItems']) {
  const ownedSetlistIds = new Set(
    (await transaction.setlist.findMany({ where: { ownerId: userId, id: { in: items.map(item => item.setlistId) } }, select: { id: true } })).map(setlist => setlist.id),
  )
  const existingById = indexById(await transaction.setlistItem.findMany({ where: { id: { in: items.map(item => item.id) } } }))
  for (const item of items) {
    const existing = existingById.get(item.id)
    if (!ownedSetlistIds.has(item.setlistId)) continue
    if (existing && existing.setlistId !== item.setlistId) continue
    if (!isIncomingNewer(item.updatedAt, readRecordVersion(existing))) continue
    const data = {
      position: item.position,
      kind: item.kind,
      songId: item.songId,
      label: item.label,
      note: item.note,
      transposeOverride: item.transposeOverride,
      updatedAt: new Date(item.updatedAt),
      deletedAt: null,
    }
    await transaction.setlistItem.upsert({ where: { id: item.id }, create: { id: item.id, setlistId: item.setlistId, ...data }, update: data })
  }
}

async function applyDeletion(transaction: Transaction, userId: string, deletion: SyncDeletion) {
  const deletedAt = new Date(deletion.deletedAt)
  if (deletion.entity === 'song') {
    const existing = await transaction.librarySong.findUnique({ where: { id: deletion.id } })
    if (!existing || existing.userId !== userId || !isIncomingNewer(deletion.deletedAt, readRecordVersion(existing))) return
    await transaction.librarySong.update({ where: { id: deletion.id }, data: { deletedAt, content: null } })
    return
  }
  if (deletion.entity === 'preference') {
    const existing = await transaction.songPreference.findUnique({ where: { userId_songId: { userId, songId: deletion.id } } })
    if (!existing || !isIncomingNewer(deletion.deletedAt, readRecordVersion(existing))) return
    await transaction.songPreference.update({ where: { userId_songId: { userId, songId: deletion.id } }, data: { deletedAt } })
    return
  }
  if (deletion.entity === 'setlist') {
    const existing = await transaction.setlist.findUnique({ where: { id: deletion.id } })
    if (!existing || existing.ownerId !== userId || !isIncomingNewer(deletion.deletedAt, readRecordVersion(existing))) return
    await transaction.setlist.update({ where: { id: deletion.id }, data: { deletedAt } })
    await transaction.setlistItem.updateMany({ where: { setlistId: deletion.id, deletedAt: null }, data: { deletedAt } })
    return
  }
  const existing = await transaction.setlistItem.findUnique({ where: { id: deletion.id }, include: { setlist: true } })
  if (!existing || existing.setlist.ownerId !== userId || !isIncomingNewer(deletion.deletedAt, readRecordVersion(existing))) return
  await transaction.setlistItem.update({ where: { id: deletion.id }, data: { deletedAt } })
}

export function applySyncChanges(userId: string, changes: SyncChanges) {
  return prisma.$transaction(async transaction => {
    await applySongs(transaction, userId, changes.songs)
    await applyPreferences(transaction, userId, changes.preferences)
    await applySetlists(transaction, userId, changes.setlists)
    await applySetlistItems(transaction, userId, changes.setlistItems)
    for (const deletion of changes.deletions) await applyDeletion(transaction, userId, deletion)
  })
}
