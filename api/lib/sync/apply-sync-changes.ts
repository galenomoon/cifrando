import { canEditSetlist, isIncomingNewer, listValidMediaLinks, resolveSongVisibility, stripImportedContent } from '@cifrando/core'
import type { SyncDeletion } from '@cifrando/core'
import type { Prisma } from '@/app/generated/prisma/client'
import { prisma } from '../prisma'
import { readSetlistRole, readSetlistRoles } from '../setlists/setlist-access'
import { indexById, readRecordVersion } from './record-version'
import type { SyncPushChanges } from './sync-request-schema'

type Transaction = Prisma.TransactionClient

async function listEditableSongIds(transaction: Transaction, userId: string, songIds: string[]) {
  const grants = await transaction.songViewer.findMany({ where: { userId, songId: { in: songIds }, role: 'editor', removedAt: null }, select: { songId: true } })
  return new Set(grants.map(grant => grant.songId))
}

async function applyCoauthorEdit(transaction: Transaction, song: SyncPushChanges['songs'][number]) {
  await transaction.librarySong.update({
    where: { id: song.id },
    data: {
      title: song.title,
      artist: song.artist,
      originalKey: song.originalKey,
      content: song.content,
      mediaLinks: listValidMediaLinks(song.mediaLinks).map(link => link.url),
      updatedAt: new Date(song.updatedAt),
    },
  })
}

async function applySongs(transaction: Transaction, userId: string, songs: SyncPushChanges['songs']) {
  const existingById = indexById(await transaction.librarySong.findMany({ where: { id: { in: songs.map(song => song.id) } } }))
  const editableSongIds = await listEditableSongIds(transaction, userId, songs.map(song => song.id))
  for (const incomingSong of songs) {
    const existing = existingById.get(incomingSong.id)
    const isCoauthorEdit = existing !== undefined && existing.userId !== userId
    if (isCoauthorEdit && !editableSongIds.has(incomingSong.id)) continue
    if (!isIncomingNewer(incomingSong.updatedAt, readRecordVersion(existing))) continue
    if (isCoauthorEdit) {
      if (!existing.deletedAt) await applyCoauthorEdit(transaction, incomingSong)
      continue
    }
    const song = stripImportedContent(incomingSong)
    const data = {
      origin: song.origin,
      sourceUrl: song.sourceUrl,
      title: song.title,
      artist: song.artist,
      originalKey: song.originalKey,
      content: song.content,
      forkOfId: song.forkOfId,
      visibility: resolveSongVisibility(incomingSong),
      mediaLinks: listValidMediaLinks(song.mediaLinks).map(link => link.url),
      savedAt: new Date(song.savedAt),
      updatedAt: new Date(song.updatedAt),
      deletedAt: null,
    }
    await transaction.librarySong.upsert({ where: { id: song.id }, create: { id: song.id, userId, ...data }, update: data })
  }
}

async function applyPreferences(transaction: Transaction, userId: string, preferences: SyncPushChanges['preferences']) {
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
      ...(preference.tempo !== undefined && { tempo: preference.tempo }),
      ...(preference.beatsPerBar !== undefined && { beatsPerBar: preference.beatsPerBar }),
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

async function applySongNotes(transaction: Transaction, userId: string, songNotes: SyncPushChanges['songNotes']) {
  const existingNotes = await transaction.songNote.findMany({ where: { userId, songId: { in: songNotes.map(note => note.songId) } } })
  const existingBySongId = new Map(existingNotes.map(note => [note.songId, note]))
  for (const note of songNotes) {
    if (!isIncomingNewer(note.updatedAt, existingBySongId.get(note.songId)?.updatedAt.getTime() ?? null)) continue
    const data = { content: note.content, updatedAt: new Date(note.updatedAt) }
    await transaction.songNote.upsert({
      where: { userId_songId: { userId, songId: note.songId } },
      create: { userId, songId: note.songId, ...data },
      update: data,
    })
  }
}

async function applySetlists(transaction: Transaction, userId: string, setlists: SyncPushChanges['setlists']) {
  const setlistIds = setlists.map(setlist => setlist.id)
  const existingById = indexById(await transaction.setlist.findMany({ where: { id: { in: setlistIds } } }))
  const roles = await readSetlistRoles(transaction, userId, setlistIds)
  for (const setlist of setlists) {
    const existing = existingById.get(setlist.id)
    const role = roles.get(setlist.id)
    if (existing && (!role || !canEditSetlist(role))) continue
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

async function applySetlistItems(transaction: Transaction, userId: string, items: SyncPushChanges['setlistItems']) {
  const roles = await readSetlistRoles(transaction, userId, items.map(item => item.setlistId))
  const existingById = indexById(await transaction.setlistItem.findMany({ where: { id: { in: items.map(item => item.id) } } }))
  for (const item of items) {
    const existing = existingById.get(item.id)
    const role = roles.get(item.setlistId)
    if (!role || !canEditSetlist(role)) continue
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
    await transaction.setlistItem.upsert({
      where: { id: item.id },
      create: { id: item.id, setlistId: item.setlistId, addedById: userId, ...data },
      update: data,
    })
  }
}

async function applyDeletion(transaction: Transaction, userId: string, deletion: SyncDeletion) {
  const deletedAt = new Date(deletion.deletedAt)
  if (deletion.entity === 'song') {
    const existing = await transaction.librarySong.findUnique({ where: { id: deletion.id } })
    if (existing && existing.userId !== userId) {
      await transaction.songViewer.updateMany({ where: { songId: deletion.id, userId, removedAt: null }, data: { removedAt: deletedAt } })
      return
    }
    if (!existing || !isIncomingNewer(deletion.deletedAt, readRecordVersion(existing))) return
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
  const existing = await transaction.setlistItem.findUnique({ where: { id: deletion.id } })
  if (!existing || !isIncomingNewer(deletion.deletedAt, readRecordVersion(existing))) return
  const role = await readSetlistRole(transaction, userId, existing.setlistId)
  if (!role || !canEditSetlist(role)) return
  await transaction.setlistItem.update({ where: { id: deletion.id }, data: { deletedAt } })
}

export function applySyncChanges(userId: string, changes: SyncPushChanges) {
  return prisma.$transaction(async transaction => {
    await applySongs(transaction, userId, changes.songs)
    await applyPreferences(transaction, userId, changes.preferences)
    await applySongNotes(transaction, userId, changes.songNotes)
    await applySetlists(transaction, userId, changes.setlists)
    await applySetlistItems(transaction, userId, changes.setlistItems)
    for (const deletion of changes.deletions) await applyDeletion(transaction, userId, deletion)
  })
}
