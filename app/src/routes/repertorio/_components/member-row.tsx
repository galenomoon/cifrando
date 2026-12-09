import type { SyncSetlistMember } from '@cifrando/core'
import { X } from 'lucide-react'
import { MemberAvatar } from '../../../components/member-avatar'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { changeMemberRole, removeMember } from '../../../services/setlist-sharing-api'
import { runSharingAction } from '../../../utils/run-sharing-action'
import { RolePicker } from './role-picker'

type MemberRowProps = {
  setlistId: string
  member: SyncSetlistMember
  isCurrentUser: boolean
  canManage: boolean
}

const ROLE_LABELS = { owner: 'dono', editor: 'edita', viewer: 'só lê' }

export function MemberRow({ setlistId, member, isCurrentUser, canManage }: MemberRowProps) {
  const isManageable = canManage && member.role !== 'owner'
  return (
    <li className="flex min-h-[52px] items-center gap-3">
      <MemberAvatar name={member.artistName} size="large" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] font-medium">
          {member.artistName}
          {isCurrentUser ? ' (você)' : ''}
        </span>
        <span className="block truncate text-[12.5px] text-text-faint">@{member.username}</span>
      </span>
      {isManageable && member.role !== 'owner' && (
        <RolePicker
          label={`Nível de ${member.artistName}`}
          role={member.role}
          onChange={role => runSharingAction(() => changeMemberRole(setlistId, member.userId, role), `${member.artistName} agora ${ROLE_LABELS[role]}`)}
        />
      )}
      {!isManageable && <span className="text-[12.5px] text-text-faint">{ROLE_LABELS[member.role]}</span>}
      {isManageable && (
        <button
          type="button"
          aria-label={`Tirar ${member.artistName} do repertório`}
          onClick={() => runSharingAction(() => removeMember(setlistId, member.userId), `${member.artistName} saiu do repertório`)}
          className="grid size-9 place-items-center rounded-lg text-text-faint hover:bg-surface-hover hover:text-text"
        >
          <X size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      )}
    </li>
  )
}
