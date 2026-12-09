import { describeProfileLinkPlatform } from '@cifrando/core'
import type { PublicProfileLink } from '@cifrando/core'
import { X } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { ProfileLinkIcon } from '../profile-link-icon'

type ProfileLinkItemProps = {
  link: PublicProfileLink
  isDisabled: boolean
  onRemove: () => void
}

export function ProfileLinkItem({ link, isDisabled, onRemove }: ProfileLinkItemProps) {
  const label = describeProfileLinkPlatform(link.platform)
  return (
    <li className="flex min-h-11 items-center gap-3 border-b border-border">
      <span className="text-text-muted">
        <ProfileLinkIcon platform={link.platform} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-medium">{label}</span>
        <span className="block truncate text-[12px] text-text-faint">{link.url}</span>
      </span>
      <button type="button" aria-label={`Remover ${label}`} disabled={isDisabled} onClick={onRemove} className="grid size-11 place-items-center text-text-faint hover:text-danger disabled:opacity-60">
        <X size={16} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    </li>
  )
}
