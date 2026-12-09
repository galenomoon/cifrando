import { User } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useSession } from '../hooks/use-session'
import { openAccountDialog } from '../stores/account-dialog-store'
import { MemberAvatar } from './member-avatar'

type AccountButtonProps = {
  className?: string
}

export function AccountButton({ className = '' }: AccountButtonProps) {
  const session = useSession()
  const label = session ? `Conta de ${session.user.artistName}` : 'Entrar'
  return (
    <button type="button" aria-label={label} title={label} onClick={() => openAccountDialog()} className={`grid size-[34px] place-items-center rounded-full ${className}`}>
      {session ? (
        <MemberAvatar name={session.user.artistName} avatarUrl={session.user.avatarUrl} size="account" />
      ) : (
        <User size={18} strokeWidth={ICON_STROKE_WIDTH} className="text-text-faint" />
      )}
    </button>
  )
}
