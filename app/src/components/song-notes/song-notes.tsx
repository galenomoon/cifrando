import { useLiveQuery } from 'dexie-react-hooks'
import { Suspense } from 'react'
import { findSongNote } from '../../database/song-notes-repository'
import { LazySongNotesEditor } from './lazy-song-notes-editor'

type SongNotesProps = {
  songId: string
}

export function SongNotes({ songId }: SongNotesProps) {
  const note = useLiveQuery(async () => (await findSongNote(songId)) ?? null, [songId])
  if (note === undefined) return null
  return (
    <Suspense fallback={<div className="min-h-[160px]" />}>
      <LazySongNotesEditor key={songId} songId={songId} content={note?.content ?? ''} />
    </Suspense>
  )
}
