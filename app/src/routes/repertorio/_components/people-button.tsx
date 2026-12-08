import { canManageSetlistMembers } from '@cifrando/core'
import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { MemberAvatar } from '../../../components/member-avatar'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { Setlist } from '../../../database/setlist'
import { requireAccount } from '../../../services/require-account'
import { runSync } from '../../../sync/run-sync'
import { MembersDialog } from './members-dialog'

type PeopleButtonProps = {
  setlist: Setlist
}

const SHARE_REASON = 'Para tocar junto, cada pessoa do repertório tem uma conta. Você entra uma vez só.'
const VISIBLE_AVATARS = 4

export function PeopleButton({ setlist }: PeopleButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isShared = setlist.members.length > 1
  const label = canManageSetlistMembers(setlist.role) ? 'Convidar' : 'Pessoas'

  function openMembers() {
    requireAccount(SHARE_REASON, async () => {
      await runSync()
      setIsOpen(true)
    })
  }

  return (
    <>
      <button type="button" onClick={openMembers} className="flex h-[46px] items-center gap-2 rounded-xl bg-surface-hover px-3.5 text-[14px] font-medium hover:bg-surface-active">
        {isShared && (
          <span className="flex">
            {setlist.members.slice(0, VISIBLE_AVATARS).map(member => (
              <MemberAvatar key={member.userId} name={member.artistName} />
            ))}
          </span>
        )}
        {!isShared && <UserPlus size={16} strokeWidth={ICON_STROKE_WIDTH} />}
        {label}
      </button>
      {isOpen && <MembersDialog setlist={setlist} onClose={() => setIsOpen(false)} />}
    </>
  )
}
