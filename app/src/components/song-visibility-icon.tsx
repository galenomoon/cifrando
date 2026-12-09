import { readSongVisibility } from '@cifrando/core'
import { Globe, Lock } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type SongVisibilityIconProps = {
  isPublic: boolean
}

export function SongVisibilityIcon({ isPublic }: SongVisibilityIconProps) {
  const isPublicSong = readSongVisibility({ isPublic }) === 'public'
  const Icon = isPublicSong ? Globe : Lock
  const label = isPublicSong ? 'Pública' : 'Privada'
  return (
    <span role="img" aria-label={label} title={label} className={`shrink-0 ${isPublicSong ? 'text-accent' : 'text-text-faint'}`}>
      <Icon aria-hidden size={13} strokeWidth={ICON_STROKE_WIDTH} />
    </span>
  )
}
