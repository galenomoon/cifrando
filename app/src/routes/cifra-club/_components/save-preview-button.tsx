import { Download } from 'lucide-react'
import { useLocation } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { saveImportedSong } from '../../../database/songs-repository'
import { closeTabsMatching } from '../../../stores/open-tabs-store'
import type { PreviewSong } from '../../../stores/preview-songs-store'

type SavePreviewButtonProps = {
  song: PreviewSong
}

export function SavePreviewButton({ song }: SavePreviewButtonProps) {
  const { pathname } = useLocation()
  return (
    <button
      type="button"
      onClick={async () => {
        await saveImportedSong(song)
        closeTabsMatching(tab => tab.path === pathname)
      }}
      className="flex h-9 items-center gap-2 rounded-lg bg-interactive px-3.5 text-[13px] font-medium text-on-interactive hover:brightness-110"
    >
      <Download size={16} strokeWidth={ICON_STROKE_WIDTH} />
      Salvar
    </button>
  )
}
