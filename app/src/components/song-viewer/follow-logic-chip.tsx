import { AudioLines } from 'lucide-react'
import { useFollowLogicSetting } from '../../hooks/use-follow-logic-setting'
import { toggleFollowLogic } from '../../stores/follow-logic-store'
import { isDesktopShell } from '../../utils/is-desktop-shell'
import { ToggleChip } from '../toggle-chip'

export function FollowLogicChip() {
  const isFollowing = useFollowLogicSetting()
  if (!isDesktopShell()) return null
  return <ToggleChip label="Seguir Logic" icon={AudioLines} isActive={isFollowing} onToggle={toggleFollowLogic} />
}
