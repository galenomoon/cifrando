import { Download } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { saveImportedSong } from '../../../database/songs-repository'
import type { PreviewSong } from '../../../stores/preview-songs-store'

type SavePreviewButtonProps = {
  song: PreviewSong
}

export function SavePreviewButton({ song }: SavePreviewButtonProps) {
  return (
    <button
      type="button"
      onClick={() => saveImportedSong(song)}
      className="flex h-9 items-center gap-2 rounded-lg bg-interactive px-3.5 text-[13px] font-medium text-on-interactive hover:brightness-110"
    >
      <Download size={16} strokeWidth={ICON_STROKE_WIDTH} />
      Salvar
    </button>
  )
}
