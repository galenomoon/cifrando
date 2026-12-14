import { Suspense, lazy } from 'react'
import type { LibrarySong } from '../../../database/library-song'

const SongEditor = lazy(() => import('./song-editor').then(module => ({ default: module.SongEditor })))

type LazySongEditorProps = {
  song: LibrarySong
  onRead: () => void
}

export function LazySongEditor({ song, onRead }: LazySongEditorProps) {
  return (
    <Suspense fallback={null}>
      <SongEditor key={song.id} song={song} onRead={onRead} />
    </Suspense>
  )
}
