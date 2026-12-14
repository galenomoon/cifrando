import { useState } from 'react'
import { SongSharingDialog } from '../../../components/song-sharing/song-sharing-dialog'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { SONG_VISIBILITY_DETAILS } from '../../../constants/song-visibility-details'
import type { LibrarySong } from '../../../database/library-song'

type SharingButtonProps = {
  song: LibrarySong
}

export function SharingButton({ song }: SharingButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { label, icon: Icon } = SONG_VISIBILITY_DETAILS[song.visibility]
  return (
    <>
      <button
        type="button"
        aria-label={`Compartilhar · ${label}`}
        title="Quem pode ver"
        onClick={() => setIsOpen(true)}
        className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] text-text-muted hover:text-text"
      >
        <Icon size={15} strokeWidth={ICON_STROKE_WIDTH} />
        {label}
      </button>
      {isOpen && <SongSharingDialog song={song} onClose={() => setIsOpen(false)} />}
    </>
  )
}
