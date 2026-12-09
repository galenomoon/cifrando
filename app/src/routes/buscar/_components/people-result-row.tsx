import { Link } from 'react-router'
import { MemberAvatar } from '../../../components/member-avatar'
import type { PublicProfileSummary } from '../../../services/public-profile-api'
import { buildProfilePath } from '../../../utils/build-profile-path'
import { formatPublicSongCount } from '../../../utils/format-public-song-count'

type PeopleResultRowProps = {
  person: PublicProfileSummary
}

export function PeopleResultRow({ person }: PeopleResultRowProps) {
  return (
    <Link to={buildProfilePath(person.username)} className="flex min-h-[58px] items-center gap-3 border-b border-border px-1.5 py-1.5 hover:bg-surface-secondary">
      <MemberAvatar name={person.artistName} avatarUrl={person.avatarUrl} size="large" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{person.artistName}</span>
        <span className="block truncate text-[12.5px] text-text-faint">
          @{person.username} · {formatPublicSongCount(person.publicSongCount)}
        </span>
      </span>
    </Link>
  )
}
