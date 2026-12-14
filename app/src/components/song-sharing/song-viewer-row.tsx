import type { SongCollaboratorRole } from '@cifrando/core'
import { X } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { SONG_COLLABORATOR_ROLE_OPTIONS } from '../../constants/song-collaborator-roles'
import type { SongCollaborator } from '../../services/song-sharing-api'
import { MemberAvatar } from '../member-avatar'
import { SegmentedControl } from '../segmented-control'

type SongViewerRowProps = {
  viewer: SongCollaborator
  onRoleChange: (role: SongCollaboratorRole) => void
  onRemove: () => void
}

export function SongViewerRow({ viewer, onRoleChange, onRemove }: SongViewerRowProps) {
  return (
    <li className="flex min-h-[52px] items-center gap-3">
      <MemberAvatar name={viewer.artistName} avatarUrl={viewer.avatarUrl} size="large" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] font-medium">{viewer.artistName}</span>
        <span className="block truncate text-[12.5px] text-text-faint">@{viewer.username}</span>
      </span>
      <SegmentedControl label={`O que ${viewer.artistName} pode fazer`} options={SONG_COLLABORATOR_ROLE_OPTIONS} value={viewer.role} onChange={onRoleChange} />
      <button type="button" aria-label={`Tirar o acesso de ${viewer.artistName}`} onClick={onRemove} className="grid size-9 place-items-center rounded-lg text-text-faint hover:bg-surface-hover hover:text-text">
        <X size={15} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    </li>
  )
}
