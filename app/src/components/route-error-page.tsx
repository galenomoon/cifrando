import { RotateCw } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { reloadToLatestVersion } from '../utils/reload-to-latest-version'
import { EmptyState } from './empty-state'
import { PrimaryButton } from './primary-button'

export function RouteErrorPage() {
  return (
    <main className="flex h-full flex-col items-center justify-center bg-surface px-5">
      <EmptyState title="Não deu para abrir esta página" description="Pode ser que o app esteja numa versão antiga. Recarregar busca a versão mais nova." />
      <PrimaryButton onClick={reloadToLatestVersion}>
        <RotateCw size={16} strokeWidth={ICON_STROKE_WIDTH} />
        Recarregar
      </PrimaryButton>
    </main>
  )
}
