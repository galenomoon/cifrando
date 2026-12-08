import { readMonotonicTime } from '../utils/read-monotonic-time'
import { generatePositionAfter, generatePositionBetween } from '@cifrando/core'
import { database } from './cifrando-database'
import { recordDeletions } from './record-deletions'
import type { Setlist, SetlistItem } from './setlist'

export type SetlistChanges = Partial<Pick<Setlist, 'name' | 'eventDate' | 'notes'>>
type NewSetlistItem = Omit<SetlistItem, 'id' | 'updatedAt' | 'dirty' | 'addedById'>
export type SetlistItemChanges = Partial<Pick<SetlistItem, 'label' | 'note' | 'transposeOverride'>>
export type AddSongResult = 'added' | 'already-in-setlist'

export const DEFAULT_SETLIST_NAME = 'Novo repertório'

export function findSetlistById(setlistId: string) {
  return database.setlists.get(setlistId)
}

export function listSetlists() {
  return database.setlists.orderBy('updatedAt').reverse().toArray()
}

export function listSetlistItems(setlistId: string) {
  return database.setlistItems.where('[setlistId+position]').between([setlistId, ''], [setlistId, '￿']).toArray()
}

function touchSetlist(setlistId: string) {
  return database.setlists.update(setlistId, { updatedAt: readMonotonicTime(), dirty: 1 })
}

function buildSetlistItem(fields: NewSetlistItem): SetlistItem {
  return { ...fields, id: crypto.randomUUID(), addedById: null, updatedAt: readMonotonicTime(), dirty: 1 }
}

function markItemChanged<Changes extends object>(changes: Changes) {
  return { ...changes, updatedAt: readMonotonicTime(), dirty: 1 as const }
}

async function findLastPosition(setlistId: string) {
  const items = await listSetlistItems(setlistId)
  return items.at(-1)?.position ?? null
}

export async function createSetlist(name = DEFAULT_SETLIST_NAME): Promise<Setlist> {
  const now = readMonotonicTime()
  const setlist: Setlist = { id: crypto.randomUUID(), name, eventDate: null, notes: '', createdAt: now, updatedAt: now, role: 'owner', members: [], dirty: 1 }
  await database.setlists.add(setlist)
  return setlist
}

export async function updateSetlist(setlistId: string, changes: SetlistChanges) {
  await database.setlists.update(setlistId, { ...changes, updatedAt: readMonotonicTime(), dirty: 1 })
}

export function deleteSetlist(setlistId: string) {
  return database.transaction('rw', [database.setlists, database.setlistItems, database.deletions], async () => {
    const itemIds = (await database.setlistItems.where('setlistId').equals(setlistId).primaryKeys()) as string[]
    await database.setlistItems.bulkDelete(itemIds)
    await database.setlists.delete(setlistId)
    await recordDeletions('setlist', [setlistId])
    await recordDeletions('setlistItem', itemIds)
  })
}

export function duplicateSetlist(setlistId: string): Promise<Setlist> {
  return database.transaction('rw', database.setlists, database.setlistItems, async () => {
    const original = await database.setlists.get(setlistId)
    if (!original) throw new Error('Repertório não encontrado para duplicar')
    const now = readMonotonicTime()
    const copy: Setlist = { ...original, id: crypto.randomUUID(), name: `${original.name} (cópia)`, createdAt: now, updatedAt: now, role: 'owner', members: [], dirty: 1 }
    const items = await listSetlistItems(setlistId)
    await database.setlists.add(copy)
    await database.setlistItems.bulkAdd(items.map(item => ({ ...item, id: crypto.randomUUID(), setlistId: copy.id, addedById: null, updatedAt: now, dirty: 1 as const })))
    return copy
  })
}

export function addSongToSetlist(setlistId: string, songId: string): Promise<AddSongResult> {
  return database.transaction('rw', database.setlists, database.setlistItems, async () => {
    const existingItem = await database.setlistItems.where({ setlistId, songId }).first()
    if (existingItem) return 'already-in-setlist'
    await database.setlistItems.add(
      buildSetlistItem({
        setlistId,
        position: generatePositionAfter(await findLastPosition(setlistId)),
        kind: 'song',
        songId,
        label: '',
        note: '',
        transposeOverride: null,
      }),
    )
    await touchSetlist(setlistId)
    return 'added'
  })
}

export function addBreakToSetlist(setlistId: string, label: string) {
  return database.transaction('rw', database.setlists, database.setlistItems, async () => {
    await database.setlistItems.add(
      buildSetlistItem({
        setlistId,
        position: generatePositionAfter(await findLastPosition(setlistId)),
        kind: 'break',
        songId: null,
        label,
        note: '',
        transposeOverride: null,
      }),
    )
    await touchSetlist(setlistId)
  })
}

export async function updateSetlistItem(itemId: string, changes: SetlistItemChanges) {
  await database.setlistItems.update(itemId, markItemChanged(changes))
}

export function removeSetlistItem(itemId: string) {
  return database.transaction('rw', database.setlistItems, database.deletions, async () => {
    await database.setlistItems.delete(itemId)
    await recordDeletions('setlistItem', [itemId])
  })
}

export function moveSetlistItem(itemId: string, targetIndex: number) {
  return database.transaction('rw', database.setlistItems, async () => {
    const item = await database.setlistItems.get(itemId)
    if (!item) return
    const otherItems = (await listSetlistItems(item.setlistId)).filter(other => other.id !== itemId)
    const before = otherItems[targetIndex - 1]?.position ?? null
    const after = otherItems[targetIndex]?.position ?? null
    await database.setlistItems.update(itemId, markItemChanged({ position: generatePositionBetween(before, after) }))
  })
}

export async function countSetlistsWithSong(songId: string) {
  const items = await database.setlistItems.where('songId').equals(songId).toArray()
  return new Set(items.map(item => item.setlistId)).size
}

export function shiftSetlistItemTranspose(itemId: string, semitones: number, songTransposeOffset: number) {
  return database.transaction('rw', database.setlistItems, async () => {
    const item = await database.setlistItems.get(itemId)
    if (!item) return
    const currentOffset = item.transposeOverride ?? songTransposeOffset
    await database.setlistItems.update(itemId, markItemChanged({ transposeOverride: currentOffset + semitones }))
  })
}
