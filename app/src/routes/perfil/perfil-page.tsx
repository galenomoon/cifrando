import { useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { MemberAvatar } from '../../components/member-avatar'
import { PageContainer } from '../../components/page-container'
import { PublicResourceFailure } from '../../components/public-resource-failure'
import { PublicSongRow } from '../../components/public-song-row'
import { usePublicResource } from '../../hooks/use-public-resource'
import { fetchPublicProfile } from '../../services/public-profile-api'
import { formatPublicSongCount } from '../../utils/format-public-song-count'
import { ProfileLinksRow } from './_components/profile-links-row'

export function PerfilPage() {
  const { username = '' } = useParams()
  const state = usePublicResource(username, fetchPublicProfile)

  if (state.status === 'loading') return null
  if (state.status !== 'ready') {
    return (
      <PublicResourceFailure
        status={state.status}
        missingTitle="Perfil não encontrado"
        missingDescription={`Ninguém usa o nome de usuário @${username}.`}
        offlineDescription="Conecte-se para ver o perfil e as cifras públicas."
      />
    )
  }
  const profile = state.resource
  return (
    <PageContainer>
      <header className="flex items-center gap-3 pt-6 pb-4 md:pt-8">
        <MemberAvatar name={profile.artistName} avatarUrl={profile.avatarUrl} size="profile" />
        <div className="min-w-0">
          <h1 className="truncate text-[24px] font-semibold tracking-tight">{profile.artistName}</h1>
          <p className="text-[13px] text-text-faint">
            @{profile.username} · {formatPublicSongCount(profile.songs.length)}
          </p>
        </div>
      </header>
      <ProfileLinksRow links={profile.links} />
      {profile.songs.length === 0 && <EmptyState title="Nenhuma cifra pública" description={`${profile.artistName} ainda não publicou composições.`} />}
      {profile.songs.map(song => (
        <PublicSongRow
          key={song.id}
          songId={song.id}
          title={song.title}
          subtitle={song.artist}
          musicalKey={song.originalKey}
          authorName={profile.artistName}
          authorAvatarUrl={profile.avatarUrl}
        />
      ))}
    </PageContainer>
  )
}
