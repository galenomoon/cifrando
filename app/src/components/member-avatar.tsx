import { UserRound } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { buildApiUrl } from '../services/api-origin'
import { CirclePhoto } from './circle-photo'

export type AvatarSize = 'stacked' | 'large' | 'profile'

type MemberAvatarProps = {
  name: string
  avatarUrl?: string | null
  size?: AvatarSize
}

const SIZE_CLASS_NAMES: Record<AvatarSize, string> = {
  stacked: '-ml-1.5 size-[26px] border-2 border-surface first:ml-0',
  large: 'size-[34px]',
  profile: 'size-[72px]',
}

const ICON_SIZES: Record<AvatarSize, number> = {
  stacked: 14,
  large: 18,
  profile: 34,
}

export function MemberAvatar({ name, avatarUrl = null, size = 'stacked' }: MemberAvatarProps) {
  return (
    <CirclePhoto
      source={avatarUrl ? buildApiUrl(avatarUrl) : null}
      label={name}
      sizeClassName={SIZE_CLASS_NAMES[size]}
      fallback={<UserRound aria-hidden size={ICON_SIZES[size]} strokeWidth={ICON_STROKE_WIDTH} />}
    />
  )
}
