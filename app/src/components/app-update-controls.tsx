import { Download, RefreshCw } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useAppUpdate } from '../hooks/use-app-update'
import type { AppUpdateState } from '../hooks/use-app-update'
import { PrimaryButton } from './primary-button'

function describeInstallProgress(state: Extract<AppUpdateState, { status: 'installing' }>) {
  if (state.progress === null) return `Baixando ${state.version}…`
  return `Baixando ${state.version}… ${Math.round(state.progress * 100)}%`
}

export function AppUpdateControls() {
  const { state, searchForUpdate, installUpdate } = useAppUpdate()
  const searchIcon = <RefreshCw size={16} strokeWidth={ICON_STROKE_WIDTH} className={state.status === 'checking' ? 'animate-spin' : ''} />

  if (state.status === 'available') {
    return (
      <PrimaryButton onClick={() => installUpdate(state.update)}>
        <Download size={16} strokeWidth={ICON_STROKE_WIDTH} />
        Atualizar para a versão {state.update.version}
      </PrimaryButton>
    )
  }
  if (state.status === 'installing') {
    return (
      <PrimaryButton disabled aria-live="polite">
        <Download size={16} strokeWidth={ICON_STROKE_WIDTH} />
        {describeInstallProgress(state)}
      </PrimaryButton>
    )
  }
  if (state.status === 'waiting-for-installer') {
    return <p className="text-[13px] leading-snug text-text-muted">Confirme a instalação da versão {state.version} na tela do Android. Seus dados continuam no aparelho.</p>
  }
  return (
    <div>
      <PrimaryButton variant="secondary" className="w-full" disabled={state.status === 'checking'} onClick={searchForUpdate}>
        {searchIcon}
        {state.status === 'checking' ? 'Procurando atualização…' : 'Procurar atualização'}
      </PrimaryButton>
      {state.status === 'up-to-date' && <p className="mt-1.5 text-[12.5px] text-text-faint">Você já está na versão mais recente.</p>}
      {state.status === 'failed' && (
        <p role="alert" className="mt-1.5 text-[12.5px] leading-snug text-danger">
          {state.message}
        </p>
      )}
    </div>
  )
}
