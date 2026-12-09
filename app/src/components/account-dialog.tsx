import { useState } from 'react'
import { AppUpdateButton } from './app-update-button'
import { AppVersionLabel } from './app-version-label'
import { useSession } from '../hooks/use-session'
import type { AccountDialogRequest } from '../stores/account-dialog-store'
import { closeAccountDialog } from '../stores/account-dialog-store'
import { showToast } from '../stores/toast-store'
import { AccountPanel } from './account-panel'
import { SegmentedControl } from './segmented-control'
import { SheetDialog } from './sheet-dialog'
import { SignInForm } from './sign-in-form'
import { SignUpForm } from './sign-up-form'

type AccountDialogProps = {
  request: AccountDialogRequest
}

type AccountMode = 'sign-in' | 'sign-up'

const MODE_OPTIONS: { value: AccountMode; label: string }[] = [
  { value: 'sign-in', label: 'Entrar' },
  { value: 'sign-up', label: 'Criar conta' },
]

const SIGNED_OUT_DESCRIPTION = 'Buscar, salvar e montar repertórios funciona sem conta. Com conta, tudo sincroniza entre seus aparelhos e você entra uma vez só.'

export function AccountDialog({ request }: AccountDialogProps) {
  const session = useSession()
  const [mode, setMode] = useState<AccountMode>('sign-in')

  function finishSignIn() {
    closeAccountDialog()
    showToast('Conectado · sincronizando sua biblioteca')
    request.onSignedIn?.()
  }

  if (session === undefined) return null
  if (session) {
    return (
      <SheetDialog title="Sua conta" onClose={closeAccountDialog}>
        <AccountPanel session={session} onSignedOut={closeAccountDialog} />
        <AppVersionLabel />
      </SheetDialog>
    )
  }
  return (
    <SheetDialog title="Entre para sincronizar" description={request.reason ?? SIGNED_OUT_DESCRIPTION} onClose={closeAccountDialog}>
      <div className="mb-4">
        <SegmentedControl label="Entrar ou criar conta" options={MODE_OPTIONS} value={mode} onChange={setMode} />
      </div>
      {mode === 'sign-in' && <SignInForm onSignedIn={finishSignIn} />}
      {mode === 'sign-up' && <SignUpForm onSignedUp={finishSignIn} />}
      <div className="mt-4">
        <AppUpdateButton />
      </div>
      <AppVersionLabel />
      <p className="mt-3.5 text-[12px] leading-normal text-text-faint">O que você já salvou neste aparelho sobe para a sua conta automaticamente.</p>
    </SheetDialog>
  )
}
