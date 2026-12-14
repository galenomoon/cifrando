import type { SongVisibility } from '@cifrando/core'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { SONG_VISIBILITY_DETAILS } from '../constants/song-visibility-details'

type SongVisibilityIconProps = {
  visibility: SongVisibility
}

export function SongVisibilityIcon({ visibility }: SongVisibilityIconProps) {
  const { label, icon: Icon } = SONG_VISIBILITY_DETAILS[visibility]
  return (
    <span role="img" aria-label={label} title={label} className={`shrink-0 ${visibility === 'private' ? 'text-text-faint' : 'text-accent'}`}>
      <Icon aria-hidden size={13} strokeWidth={ICON_STROKE_WIDTH} />
    </span>
  )
}
