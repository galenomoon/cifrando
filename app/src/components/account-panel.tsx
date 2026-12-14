import { LogOut, RefreshCw, Settings } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useSyncStatus } from '../hooks/use-sync-status'
import { signOut } from '../services/account-actions'
import type { AccountSession } from '../services/account-session'
import { closeAccountDialog } from '../stores/account-dialog-store'
import { requestSync } from '../sync/sync-scheduler'
import { describeSyncStatus } from '../utils/describe-sync-status'
import { AccountProfileHeader } from './account-profile-header'
import { AppUpdateButton } from './app-update-button'
import { PrimaryButton } from './primary-button'
import { SyncQueueList } from './sync-queue-list'

type AccountPanelProps = {
  session: AccountSession
  onSignedOut: () => void
}

export function AccountPanel({ session, onSignedOut }: AccountPanelProps) {
  const { state, pendingCount } = useSyncStatus()
  const [pendingWarning, setPendingWarning] = useState<number | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const navigate = useNavigate()

  function openSettings() {
    closeAccountDialog()
    navigate('/ajustes')
  }

  async function signOutOfDevice(discardPendingChanges: boolean) {
    setIsSigningOut(true)
    const result = await signOut({ discardPendingChanges })
    setIsSigningOut(false)
    if (result.status === 'has-pending-changes') return setPendingWarning(result.pendingCount)
    onSignedOut()
  }

  return (
    <div>
      <AccountProfileHeader user={session.user} />
      <p className="mb-4 text-[13px] text-text-muted">{describeSyncStatus(state, pendingCount, true).label}. Este aparelho fica conectado até você sair.</p>
      <SyncQueueList />
      {pendingWarning !== null && (
        <p role="alert" className="mb-3 text-[13px] leading-snug text-danger">
          Ainda há {pendingWarning === 1 ? '1 alteração' : `${pendingWarning} alterações`} sem enviar. Se sair agora, elas se perdem.
        </p>
      )}
      <div className="flex flex-col gap-2">
        <PrimaryButton variant="secondary" onClick={openSettings}>
          <Settings size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Ajustes da conta
        </PrimaryButton>
        <PrimaryButton variant="secondary" onClick={() => requestSync(0)}>
          <RefreshCw size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Sincronizar agora
        </PrimaryButton>
        <PrimaryButton variant="secondary" disabled={isSigningOut} onClick={() => signOutOfDevice(pendingWarning !== null)}>
          <LogOut size={16} strokeWidth={ICON_STROKE_WIDTH} />
          {pendingWarning !== null ? 'Sair mesmo assim' : 'Sair deste aparelho'}
        </PrimaryButton>
        <AppUpdateButton />
      </div>
    </div>
  )
}
