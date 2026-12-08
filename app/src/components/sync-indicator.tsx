import { useSession } from '../hooks/use-session'
import { useSyncStatus } from '../hooks/use-sync-status'
import { openAccountDialog } from '../stores/account-dialog-store'
import { describeSyncStatus } from '../utils/describe-sync-status'

const DOT_CLASS_NAMES = {
  neutral: 'bg-text-faint',
  ok: 'bg-success',
  warning: 'bg-warning',
}

export function SyncIndicator() {
  const session = useSession()
  const { state, pendingCount } = useSyncStatus()
  const description = describeSyncStatus(state, pendingCount, Boolean(session))
  return (
    <button type="button" onClick={() => openAccountDialog()} className="flex h-[22px] items-center gap-2 rounded px-2 hover:bg-surface-hover hover:text-text">
      <span className={`size-[7px] rounded-full ${DOT_CLASS_NAMES[description.tone]}`} />
      {description.label}
    </button>
  )
}
