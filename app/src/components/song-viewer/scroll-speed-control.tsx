import { SCROLL_SPEEDS } from '../../constants/default-preference'
import type { SongSettings } from '../../hooks/use-song-settings'
import { StepperControl } from '../stepper-control'

type ScrollSpeedControlProps = {
  settings: SongSettings
}

function stepScrollSpeed(currentSpeed: number, direction: number) {
  const currentIndex = SCROLL_SPEEDS.indexOf(currentSpeed)
  const nextIndex = Math.min(SCROLL_SPEEDS.length - 1, Math.max(0, currentIndex + direction))
  return SCROLL_SPEEDS[nextIndex]
}

export function ScrollSpeedControl({ settings }: ScrollSpeedControlProps) {
  const { preference, changePreference } = settings
  return (
    <StepperControl
      className="flex-1"
      label="Vel."
      value={`${preference.scrollSpeed}×`}
      decreaseLabel="Rolar mais devagar"
      increaseLabel="Rolar mais rápido"
      onDecrease={() => changePreference(current => ({ scrollSpeed: stepScrollSpeed(current.scrollSpeed, -1) }))}
      onIncrease={() => changePreference(current => ({ scrollSpeed: stepScrollSpeed(current.scrollSpeed, 1) }))}
    />
  )
}
