import { EmptyState } from './empty-state'

type PublicResourceFailureProps = {
  status: 'missing' | 'offline' | 'error'
  missingTitle: string
  missingDescription: string
  offlineDescription: string
}

export function PublicResourceFailure({ status, missingTitle, missingDescription, offlineDescription }: PublicResourceFailureProps) {
  if (status === 'missing') return <EmptyState title={missingTitle} description={missingDescription} />
  if (status === 'offline') return <EmptyState title="Sem conexão" description={offlineDescription} />
  return <EmptyState title="Não deu para abrir" description="O servidor não respondeu como esperado. Tente de novo em instantes." />
}
