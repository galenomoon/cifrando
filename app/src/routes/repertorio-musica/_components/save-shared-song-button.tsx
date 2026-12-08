import { Download } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { database } from '../../../database/cifrando-database'
import type { LibrarySong } from '../../../database/library-song'
import { saveSharedSongToLibrary } from '../../../database/save-shared-song'
import { showToast } from '../../../stores/toast-store'

type SaveSharedSongButtonProps = {
  song: LibrarySong
}

export function SaveSharedSongButton({ song }: SaveSharedSongButtonProps) {
  const isInLibrary = useLiveQuery(async () => Boolean(await database.songs.get(song.id)), [song.id], true)
  if (isInLibrary) return null
  return (
    <button
      type="button"
      onClick={async () => {
        await saveSharedSongToLibrary(song)
        showToast(`${song.title} foi para a sua biblioteca`)
      }}
      className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active"
    >
      <Download size={15} strokeWidth={ICON_STROKE_WIDTH} />
      <span className="hidden sm:inline">Salvar na biblioteca</span>
    </button>
  )
}
