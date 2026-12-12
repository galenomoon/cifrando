import { CircleHelp, Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useFollowLogicSetting } from '../hooks/use-follow-logic-setting'
import { useMidiSync } from '../hooks/use-midi-sync'
import { isDesktopShell } from '../utils/is-desktop-shell'
import { MidiSyncHelpDialog } from './midi-sync-help-dialog'

export function MidiSyncStatus() {
  const isFollowing = useFollowLogicSetting()
  const { hasSignal, isPlaying, bar } = useMidiSync()
  const [isShowingHelp, setIsShowingHelp] = useState(false)
  if (!isDesktopShell() || !isFollowing) return null
  const StateIcon = isPlaying ? Play : Pause
  return (
    <>
      <button type="button" onClick={() => setIsShowingHelp(true)} className="flex h-full items-center gap-1.5 px-2 hover:text-text-muted">
        {hasSignal && <StateIcon size={11} strokeWidth={ICON_STROKE_WIDTH} />}
        {hasSignal ? `Logic · compasso ${bar}` : 'Logic sem sinal'}
        {!hasSignal && <CircleHelp size={12} strokeWidth={ICON_STROKE_WIDTH} />}
      </button>
      {isShowingHelp && <MidiSyncHelpDialog onClose={() => setIsShowingHelp(false)} />}
    </>
  )
}
