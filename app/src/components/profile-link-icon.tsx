import type { ProfileLinkPlatform } from '@cifrando/core'
import { PROFILE_LINK_ICONS } from '../constants/profile-link-icons'

type ProfileLinkIconProps = {
  platform: ProfileLinkPlatform
  size?: number
}

export function ProfileLinkIcon({ platform, size = 18 }: ProfileLinkIconProps) {
  const Icon = PROFILE_LINK_ICONS[platform]
  return <Icon aria-hidden size={size} />
}
