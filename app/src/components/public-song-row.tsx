import { Link } from 'react-router'
import { KeyPill } from './key-pill'
import { MemberAvatar } from './member-avatar'

type PublicSongRowProps = {
  songId: string
  title: string
  subtitle: string
  musicalKey: string
  authorName: string
  authorAvatarUrl: string | null
}

export function PublicSongRow({ songId, title, subtitle, musicalKey, authorName, authorAvatarUrl }: PublicSongRowProps) {
  return (
    <Link to={`/p/${songId}`} className="flex min-h-[58px] items-center gap-3 border-b border-border px-1.5 py-2 hover:bg-surface-secondary">
      <MemberAvatar name={authorName} avatarUrl={authorAvatarUrl} size="row" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{title}</span>
        <span className="block truncate text-[12.5px] text-text-faint">{subtitle}</span>
      </span>
      <KeyPill musicalKey={musicalKey} />
    </Link>
  )
}
