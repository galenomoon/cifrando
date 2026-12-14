import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { MemberAvatar } from '../../components/member-avatar'
import { PageContainer } from '../../components/page-container'
import { PublicResourceFailure } from '../../components/public-resource-failure'
import { ListenButton } from '../../components/song-viewer/listen-button'
import { MediaPlayerPanel } from '../../components/song-viewer/media-player-panel'
import { SongSheet } from '../../components/song-viewer/song-sheet'
import { usePublicResource } from '../../hooks/use-public-resource'
import { useSession } from '../../hooks/use-session'
import { fetchPublicSong } from '../../services/public-song-api'
import { buildProfilePath } from '../../utils/build-profile-path'
import { useRegisterTab } from '../../hooks/use-register-tab'

export function PublicaPage() {
  const { songId = '' } = useParams()
  const session = useSession()
  const state = usePublicResource(songId, fetchPublicSong, session?.user.id)
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)
  useRegisterTab(state.status === 'missing' ? null : state.status === 'ready' ? state.resource.title : 'Música compartilhada')

  if (state.status === 'loading') return null
  if (state.status !== 'ready') {
    return (
      <PublicResourceFailure
        status={state.status}
        missingTitle="Música não encontrada"
        missingDescription="Ela não existe ou o autor deixou de compartilhar."
        offlineDescription="Conecte-se para abrir uma música compartilhada."
      />
    )
  }
  const song = state.resource
  return (
    <PageContainer isWide>
      <header className="pt-6 pb-2 md:pt-8">
        <div className="flex items-start gap-2">
          <h1 className="min-w-0 flex-1 text-[26px] font-semibold tracking-tight md:text-[28px]">{song.title}</h1>
          {song.mediaLinks.length > 0 && <ListenButton isPlayerOpen={isPlayerOpen} onToggle={() => setIsPlayerOpen(isOpen => !isOpen)} />}
        </div>
        <p className="mt-1 text-[13.5px] text-text-faint">
          {song.artist} · composição de{' '}
          <Link to={buildProfilePath(song.authorUsername)} className="inline-flex items-center gap-1.5 align-middle text-text-muted hover:text-accent">
            <MemberAvatar name={song.authorName} avatarUrl={song.authorAvatarUrl} size="inline" />
            {song.authorName} (@{song.authorUsername})
          </Link>{' '}
          · tom {song.originalKey}
        </p>
      </header>
      <SongSheet content={song.content} renderOptions={{ semitones: 0, useFlats: false, simplify: false }} fontSize={16} columns="auto" onChordSelect={() => undefined} />
      {isPlayerOpen && <MediaPlayerPanel songTitle={song.title} mediaLinks={song.mediaLinks} onClose={() => setIsPlayerOpen(false)} />}
    </PageContainer>
  )
}
