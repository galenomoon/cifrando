import { canManageSetlistMembers } from '@cifrando/core'
import { useNavigate } from 'react-router'
import { PrimaryButton } from '../../../components/primary-button'
import { SheetDialog } from '../../../components/sheet-dialog'
import type { Setlist } from '../../../database/setlist'
import { useSession } from '../../../hooks/use-session'
import { removeMember } from '../../../services/setlist-sharing-api'
import { runSharingAction } from '../../../utils/run-sharing-action'
import { AudienceLinkSection } from './audience-link-section'
import { InviteByUsernameSection } from './invite-by-username-section'
import { InviteLinkSection } from './invite-link-section'
import { MemberRow } from './member-row'

type MembersDialogProps = {
  setlist: Setlist
  onClose: () => void
}

const OWNER_DESCRIPTION = 'Quem edita adiciona músicas, reordena e muda o tom do show. Quem só lê abre e toca. Capo, fonte e colunas são sempre de cada um.'
const MEMBER_DESCRIPTION = 'Só o dono convida pessoas e muda o nível delas.'

export function MembersDialog({ setlist, onClose }: MembersDialogProps) {
  const session = useSession()
  const navigate = useNavigate()
  const canManage = canManageSetlistMembers(setlist.role)
  const currentUserId = session?.user.id ?? ''
  const members = setlist.members.length > 0 ? setlist.members : []

  async function leaveSetlist() {
    const hasLeft = await runSharingAction(() => removeMember(setlist.id, currentUserId), `Você saiu de ${setlist.name}`)
    if (!hasLeft) return
    onClose()
    navigate('/repertorios', { replace: true })
  }

  return (
    <SheetDialog title={canManage ? `Tocar junto: ${setlist.name}` : `Pessoas em ${setlist.name}`} description={canManage ? OWNER_DESCRIPTION : MEMBER_DESCRIPTION} onClose={onClose}>
      {canManage && <InviteLinkSection setlistId={setlist.id} />}
      {canManage && <InviteByUsernameSection setlistId={setlist.id} memberIds={members.map(member => member.userId)} />}
      {canManage && <AudienceLinkSection setlistId={setlist.id} />}
      {members.length > 0 && (
        <ul aria-label="Pessoas no repertório" className="flex flex-col">
          {members.map(member => (
            <MemberRow key={member.userId} setlistId={setlist.id} member={member} isCurrentUser={member.userId === currentUserId} canManage={canManage} />
          ))}
        </ul>
      )}
      {!canManage && (
        <PrimaryButton variant="secondary" onClick={leaveSetlist} className="mt-4 w-full">
          Sair do repertório
        </PrimaryButton>
      )}
    </SheetDialog>
  )
}
