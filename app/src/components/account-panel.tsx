import { LogOut, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useSyncStatus } from '../hooks/use-sync-status'
import { signOut } from '../services/account-actions'
import type { AccountSession } from '../services/account-session'
import { requestSync } from '../sync/sync-scheduler'
import { describeSyncStatus } from '../utils/describe-sync-status'
import { PrimaryButton } from './primary-button'

type AccountPanelProps = {
  session: AccountSession
  onSignedOut: () => void
}

export function AccountPanel({ session, onSignedOut }: AccountPanelProps) {
  const { state, pendingCount } = useSyncStatus()
  const [pendingWarning, setPendingWarning] = useState<number | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function signOutOfDevice(discardPendingChanges: boolean) {
    setIsSigningOut(true)
    const result = await signOut({ discardPendingChanges })
    setIsSigningOut(false)
    if (result.status === 'has-pending-changes') return setPendingWarning(result.pendingCount)
    onSignedOut()
  }

  return (
    <div>
      <p className="mb-1 text-[15px] font-semibold">{session.user.artistName}</p>
      <p className="mb-4 text-[13px] text-text-muted">
        @{session.user.username} · {session.user.email}
      </p>
      <p className="mb-4 text-[13px] text-text-muted">{describeSyncStatus(state, pendingCount, true).label}. Este aparelho fica conectado até você sair.</p>
      {pendingWarning !== null && (
        <p role="alert" className="mb-3 text-[13px] leading-snug text-danger">
          Ainda há {pendingWarning === 1 ? '1 alteração' : `${pendingWarning} alterações`} sem enviar. Se sair agora, elas se perdem.
        </p>
      )}
      <div className="flex flex-col gap-2">
        <PrimaryButton variant="secondary" onClick={() => requestSync(0)}>
          <RefreshCw size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Sincronizar agora
        </PrimaryButton>
        <PrimaryButton variant="secondary" disabled={isSigningOut} onClick={() => signOutOfDevice(pendingWarning !== null)}>
          <LogOut size={16} strokeWidth={ICON_STROKE_WIDTH} />
          {pendingWarning !== null ? 'Sair mesmo assim' : 'Sair deste aparelho'}
        </PrimaryButton>
      </div>
    </div>
  )
}
