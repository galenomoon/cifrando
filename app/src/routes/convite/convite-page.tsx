import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { PrimaryButton } from '../../components/primary-button'
import { requireAccount } from '../../services/require-account'
import { acceptInvite, previewInvite } from '../../services/setlist-sharing-api'
import type { InvitePreview } from '../../services/setlist-sharing-api'
import { SharingRequestError } from '../../services/sharing-request-error'
import { runSync } from '../../sync/run-sync'

type InviteState = { status: 'loading' } | { status: 'ready'; invite: InvitePreview } | { status: 'invalid' } | { status: 'unreachable' }

const JOIN_REASON = 'Para entrar num repertório compartilhado você precisa de uma conta. Você entra uma vez só.'
const ROLE_DESCRIPTIONS = { editor: 'Você vai poder adicionar músicas, reordenar e mudar o tom do show.', viewer: 'Você vai poder abrir e tocar o repertório.' }

export function ConvitePage() {
  const { token = '' } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState<InviteState>({ status: 'loading' })
  const [joinError, setJoinError] = useState<string | null>(null)
  const [isJoining, setIsJoining] = useState(false)

  useEffect(() => {
    let isCurrent = true
    previewInvite(token)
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

  function joinSetlist() {
    requireAccount(JOIN_REASON, async () => {
      setIsJoining(true)
      setJoinError(null)
      try {
        const setlistId = await acceptInvite(token)
        await runSync()
        navigate(`/repertorios/${setlistId}`, { replace: true })
      } catch (error) {
        setJoinError(error instanceof SharingRequestError ? error.message : 'Sem conexão: entrar num repertório precisa de internet')
      }
      setIsJoining(false)
    })
  }

  if (state.status === 'loading') return null
  if (state.status === 'invalid') return <EmptyState title="Convite inválido" description="Este convite não vale mais: peça um link novo para quem convidou." />
  if (state.status === 'unreachable') return <EmptyState title="Sem conexão" description="Conecte-se para abrir o convite." />
  return (
    <PageContainer>
      <div className="mx-auto max-w-md pt-16 text-center">
        <p className="text-[13px] text-text-faint">
          {state.invite.ownerName} (@{state.invite.ownerUsername}) convidou você para
        </p>
        <h1 className="mt-2 mb-3 text-[28px] font-semibold tracking-tight">{state.invite.setlistName}</h1>
        <p className="mb-6 text-[14px] text-text-muted">{ROLE_DESCRIPTIONS[state.invite.role]}</p>
        {joinError && <p role="alert" className="mb-3 text-[13px] text-danger">{joinError}</p>}
        <PrimaryButton onClick={joinSetlist} disabled={isJoining} className="w-full">
          {isJoining ? 'Entrando…' : 'Entrar no repertório'}
        </PrimaryButton>
      </div>
    </PageContainer>
  )
}
