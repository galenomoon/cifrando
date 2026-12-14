import { openAccountDialog } from '../stores/account-dialog-store'
import { EmptyState } from './empty-state'
import { PrimaryButton } from './primary-button'

type PublicResourceFailureProps = {
  status: 'missing' | 'needs-account' | 'offline' | 'error'
  missingTitle: string
  missingDescription: string
  offlineDescription: string
}

export function PublicResourceFailure({ status, missingTitle, missingDescription, offlineDescription }: PublicResourceFailureProps) {
  if (status === 'missing') return <EmptyState title={missingTitle} description={missingDescription} />
  if (status === 'needs-account') {
    return (
      <div className="flex flex-col items-center pb-10">
        <EmptyState title="Música privada" description="Quem escreveu compartilhou só com algumas pessoas. Entre com a conta que recebeu o convite." />
        <PrimaryButton onClick={() => openAccountDialog('Entre com a conta que recebeu o convite para ver a música.')}>Entrar</PrimaryButton>
      </div>
    )
  }
  if (status === 'offline') return <EmptyState title="Sem conexão" description={offlineDescription} />
  return <EmptyState title="Não deu para abrir" description="O servidor não respondeu como esperado. Tente de novo em instantes." />
}
