import { User } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useSession } from '../hooks/use-session'
import { openAccountDialog } from '../stores/account-dialog-store'

type AccountButtonProps = {
  className?: string
}

function extractInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')
}

export function AccountButton({ className = '' }: AccountButtonProps) {
  const session = useSession()
  const label = session ? `Conta de ${session.user.artistName}` : 'Entrar'
  return (
    <button type="button" aria-label={label} title={label} onClick={() => openAccountDialog()} className={`grid size-[34px] place-items-center rounded-full ${className}`}>
      {session ? (
        <span className="grid size-[28px] place-items-center rounded-full bg-interactive text-[11px] font-semibold text-on-interactive">{extractInitials(session.user.artistName)}</span>
      ) : (
        <User size={18} strokeWidth={ICON_STROKE_WIDTH} className="text-text-faint" />
      )}
    </button>
  )
}
