import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { PrimaryButton } from '../../components/primary-button'
import { requireAccount } from '../../services/require-account'
import { acceptSongInvite, previewSongInvite } from '../../services/song-sharing-api'
import type { SongInvitePreview } from '../../services/song-sharing-api'
import { describeActionError } from '../../utils/describe-action-error'

type SongInviteState = { status: 'loading' } | { status: 'ready'; invite: SongInvitePreview } | { status: 'invalid' } | { status: 'unreachable' }

const OPEN_REASON = 'Crie sua conta (ou entre) para ver a música que compartilharam com você. É uma vez só.'

export function ConviteMusicaPage() {
  const { token = '' } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState<SongInviteState>({ status: 'loading' })
  const [openError, setOpenError] = useState<string | null>(null)

  useEffect(() => {
    let isCurrent = true
    previewSongInvite(token)
      .then(invite => {
        if (isCurrent) setState(invite ? { status: 'ready', invite } : { status: 'invalid' })
      })
      .catch(() => {
        if (isCurrent) setState({ status: 'unreachable' })
      })
    return () => {
      isCurrent = false
    }
  }, [token])

  function openSong() {
    requireAccount(
      OPEN_REASON,
      async () => {
        setOpenError(null)
        try {
          const songId = await acceptSongInvite(token)
          navigate(`/p/${songId}`, { replace: true })
        } catch (error) {
          setOpenError(describeActionError(error, 'Sem conexão: abrir o convite precisa de internet'))
        }
      },
      'sign-up',
    )
  }

  if (state.status === 'loading') return null
  if (state.status === 'invalid') return <EmptyState title="Convite inválido" description="Este convite não vale mais: peça um link novo para quem convidou." />
  if (state.status === 'unreachable') return <EmptyState title="Sem conexão" description="Conecte-se para abrir o convite." />
  return (
    <PageContainer>
      <div className="mx-auto max-w-md pt-16 text-center">
        <p className="text-[13px] text-text-faint">
          {state.invite.authorName} (@{state.invite.authorUsername}) compartilhou com você
        </p>
        <h1 className="mt-2 mb-6 text-[28px] font-semibold tracking-tight">{state.invite.songTitle}</h1>
        {openError && (
          <p role="alert" className="mb-3 text-[13px] text-danger">
            {openError}
          </p>
        )}
        <PrimaryButton onClick={openSong} className="w-full">
          Abrir a música
        </PrimaryButton>
      </div>
    </PageContainer>
  )
}
