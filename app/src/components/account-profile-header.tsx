import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import type { AccountUser } from '../services/account-session'
import { closeAccountDialog } from '../stores/account-dialog-store'
import { buildProfilePath } from '../utils/build-profile-path'
import { MemberAvatar } from './member-avatar'
import { ProfileLinksEditor } from './profile-links/profile-links-editor'
import { ProfilePhotoEditor } from './profile-photo/profile-photo-editor'

type AccountProfileHeaderProps = {
  user: AccountUser
}

export function AccountProfileHeader({ user }: AccountProfileHeaderProps) {
  const [isEditingPhoto, setIsEditingPhoto] = useState(false)
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <button
          type="button"
          aria-label="Mudar foto de perfil"
          onClick={() => setIsEditingPhoto(true)}
          className="relative shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <MemberAvatar name={user.artistName} avatarUrl={user.avatarUrl} size="profile" />
          <span className="absolute right-0 bottom-0 grid size-6 place-items-center rounded-full border-2 border-surface bg-interactive text-on-interactive">
            <Pencil size={12} strokeWidth={ICON_STROKE_WIDTH} />
          </span>
        </button>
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
      {isEditingPhoto && <ProfilePhotoEditor hasPhoto={Boolean(user.avatarUrl)} onClose={() => setIsEditingPhoto(false)} />}
      <ProfileLinksEditor username={user.username} cachedLinks={user.profileLinks} />
    </div>
  )
}
