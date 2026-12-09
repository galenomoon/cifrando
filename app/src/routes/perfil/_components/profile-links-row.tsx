import { describeProfileLinkPlatform } from '@cifrando/core'
import type { PublicProfileLink } from '@cifrando/core'
import { ProfileLinkIcon } from '../../../components/profile-link-icon'

type ProfileLinksRowProps = {
  links: PublicProfileLink[]
}

export function ProfileLinksRow({ links }: ProfileLinksRowProps) {
  if (links.length === 0) return null
  return (
    <ul aria-label="Links" className="mb-4 flex flex-wrap gap-2">
      {links.map(link => (
        <li key={link.platform}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label={describeProfileLinkPlatform(link.platform)}
            title={describeProfileLinkPlatform(link.platform)}
            className="grid size-11 place-items-center rounded-full bg-surface-hover text-text-muted hover:bg-surface-active hover:text-text"
          >
            <ProfileLinkIcon platform={link.platform} />
          </a>
        </li>
      ))}
    </ul>
  )
}
