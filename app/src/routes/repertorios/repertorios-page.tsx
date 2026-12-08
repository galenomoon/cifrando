import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { PageHeader } from '../../components/page-header'

export function RepertoriosPage() {
  return (
    <PageContainer>
      <PageHeader title="Repertórios" description="Monte o show aqui. No palco, uma música leva à próxima." />
      <EmptyState
        title="Nenhum repertório ainda"
        description="Crie um repertório, adicione músicas da sua biblioteca e toque tudo em sequência no modo palco."
      />
    </PageContainer>
  )
}
