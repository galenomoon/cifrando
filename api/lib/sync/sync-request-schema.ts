import { SONG_VISIBILITIES } from '@cifrando/core'
import { z } from 'zod'

const MAX_ITEMS_PER_KIND = 5000
const MAX_TEXT_LENGTH = 200_000
const timestamp = z.number().int().nonnegative()
const identifier = z.string().min(1).max(200)
const shortText = z.string().max(500)

const songSchema = z.object({
  id: identifier,
  origin: z.enum(['import', 'own', 'fork']),
  sourceUrl: z.string().max(500).nullable(),
  title: shortText,
  artist: shortText,
  originalKey: z.string().max(20),
  content: z.string().max(MAX_TEXT_LENGTH).nullable(),
  forkOfId: identifier.nullable(),
  isPublic: z.boolean(),
  visibility: z.enum(SONG_VISIBILITIES).optional(),
  mediaLinks: z.array(z.string().max(500)).max(20).default([]),
  savedAt: timestamp,
  updatedAt: timestamp,
})

const preferenceSchema = z.object({
  songId: identifier,
  transposeOffset: z.number().int().min(-48).max(48),
  capo: z.number().int().min(0).max(24),
  fontSize: z.number().int().min(8).max(64),
  columns: z.enum(['one', 'two', 'auto']),
  simplify: z.boolean(),
  scrollSpeed: z.number().min(0.1).max(10),
  tempo: z.number().int().min(0).max(300).optional(),
  beatsPerBar: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
  updatedAt: timestamp,
})

const songNoteSchema = z.object({
  songId: identifier,
  content: z.string().max(MAX_TEXT_LENGTH),
  updatedAt: timestamp,
})

const setlistSchema = z.object({
  id: identifier,
  name: shortText,
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  notes: z.string().max(5000),
  createdAt: timestamp,
  updatedAt: timestamp,
  role: z.enum(['owner', 'editor', 'viewer']).optional(),
  members: z.array(z.unknown()).optional(),
})

const setlistItemSchema = z.object({
  id: identifier,
  setlistId: identifier,
  position: z.string().min(1).max(100),
  kind: z.enum(['song', 'break']),
  songId: identifier.nullable(),
  label: shortText,
  note: shortText,
  transposeOverride: z.number().int().min(-48).max(48).nullable(),
  addedById: identifier.nullable().optional(),
  updatedAt: timestamp,
})

const deletionSchema = z.object({
  entity: z.enum(['song', 'preference', 'setlist', 'setlistItem']),
  id: identifier,
  deletedAt: timestamp,
})

export const syncRequestSchema = z.object({
  cursor: timestamp.nullable(),
  changes: z.object({
    songs: z.array(songSchema).max(MAX_ITEMS_PER_KIND),
    preferences: z.array(preferenceSchema).max(MAX_ITEMS_PER_KIND),
    songNotes: z.array(songNoteSchema).max(MAX_ITEMS_PER_KIND).default([]),
    setlists: z.array(setlistSchema).max(MAX_ITEMS_PER_KIND),
    setlistItems: z.array(setlistItemSchema).max(MAX_ITEMS_PER_KIND),
    deletions: z.array(deletionSchema).max(MAX_ITEMS_PER_KIND),
  }),
})

export type SyncPushChanges = z.infer<typeof syncRequestSchema>['changes']
