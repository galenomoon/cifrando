import { SheetDialog } from '../sheet-dialog'
import { SongNotes } from '../song-notes/song-notes'

type SongNotesSheetProps = {
  songId: string
  songTitle: string
  onClose: () => void
}

export function SongNotesSheet({ songId, songTitle, onClose }: SongNotesSheetProps) {
  return (
    <SheetDialog title="Notas" description={songTitle} onClose={onClose}>
      <SongNotes songId={songId} />
    </SheetDialog>
  )
}
