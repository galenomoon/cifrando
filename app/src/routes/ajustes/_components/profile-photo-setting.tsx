import { useState } from 'react'
import { MemberAvatar } from '../../../components/member-avatar'
import { ProfilePhotoEditor } from '../../../components/profile-photo/profile-photo-editor'
import type { AccountUser } from '../../../services/account-session'

type ProfilePhotoSettingProps = {
  user: AccountUser
}

export function ProfilePhotoSetting({ user }: ProfilePhotoSettingProps) {
  const [isEditingPhoto, setIsEditingPhoto] = useState(false)
  return (
    <div className="mb-5 flex items-center gap-4">
      <MemberAvatar name={user.artistName} avatarUrl={user.avatarUrl} size="profile" />
      <button type="button" onClick={() => setIsEditingPhoto(true)} className="h-9 rounded-lg bg-surface-hover px-3 text-[13px] text-text-muted hover:text-text">
        Mudar foto de perfil
      </button>
      {isEditingPhoto && <ProfilePhotoEditor hasPhoto={Boolean(user.avatarUrl)} onClose={() => setIsEditingPhoto(false)} />}
    </div>
  )
}
