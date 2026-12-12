import { Link } from 'react-router'
import type { AccountUser } from '../services/account-session'
import { closeAccountDialog } from '../stores/account-dialog-store'
import { buildProfilePath } from '../utils/build-profile-path'
import { MemberAvatar } from './member-avatar'

type AccountProfileHeaderProps = {
  user: AccountUser
}

export function AccountProfileHeader({ user }: AccountProfileHeaderProps) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <MemberAvatar name={user.artistName} avatarUrl={user.avatarUrl} size="profile" />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold">{user.artistName}</p>
        <p className="truncate text-[13px] text-text-muted">
          @{user.username} · {user.email}
        </p>
        <Link to={buildProfilePath(user.username)} onClick={closeAccountDialog} className="inline-block py-1 text-[13px] text-accent hover:underline">
          Ver meu perfil público
        </Link>
      </div>
    </div>
  )
}
