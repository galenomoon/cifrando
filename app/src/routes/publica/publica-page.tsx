import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { SongSheet } from '../../components/song-viewer/song-sheet'
import { fetchPublicSong } from '../../services/public-song-api'
import type { PublicSong } from '../../services/public-song-api'
import { describeRequestFailure } from '../../utils/describe-request-failure'

type PublicSongState = { status: 'loading' } | { status: 'ready'; song: PublicSong } | { status: 'missing' } | { status: 'offline' } | { status: 'error' }

export function PublicaPage() {
  const { songId = '' } = useParams()
  const [state, setState] = useState<PublicSongState>({ status: 'loading' })

  useEffect(() => {
    let isCurrent = true
    fetchPublicSong(songId)
      .then(song => {
        if (isCurrent) setState(song ? { status: 'ready', song } : { status: 'missing' })
      })
      .catch((error: unknown) => {
        if (isCurrent) setState({ status: describeRequestFailure(error) === 'offline' ? 'offline' : 'error' })
      })
    return () => {
      isCurrent = false
    }
  }, [songId])

  if (state.status === 'loading') return null
  if (state.status === 'missing') return <EmptyState title="Música não encontrada" description="Ela não existe ou o autor deixou de compartilhar." />
  if (state.status === 'offline') return <EmptyState title="Sem conexão" description="Conecte-se para abrir uma música compartilhada." />
  if (state.status === 'error') return <EmptyState title="Não deu para abrir" description="O servidor não respondeu como esperado. Tente de novo em instantes." />
  return (
    <PageContainer isWide>
      <header className="pt-6 pb-2 md:pt-8">
        <h1 className="text-[26px] font-semibold tracking-tight md:text-[28px]">{state.song.title}</h1>
        <p className="mt-1 text-[13.5px] text-text-faint">
          {state.song.artist} · composição de {state.song.authorName} (@{state.song.authorUsername}) · tom {state.song.originalKey}
        </p>
      </header>
      <SongSheet content={state.song.content} renderOptions={{ semitones: 0, useFlats: false, simplify: false }} fontSize={16} columns="auto" onChordSelect={() => undefined} />
    </PageContainer>
  )
}
