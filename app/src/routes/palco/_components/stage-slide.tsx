import type { StageEntry } from '../../../database/stage-setlist'
import { StageBreak } from './stage-break'
import { StageSheet } from './stage-sheet'

type StageSlideProps = {
  entry: StageEntry
  isCurrent: boolean
  fontBias: number
  enterDirection: 'forward' | 'backward' | null
  isAutoScrolling: boolean
  onScrollNeedChange: (needsScroll: boolean) => void
  onAutoScrollStop: () => void
}

const ENTER_ANIMATION_CLASS_NAMES = {
  forward: 'animate-[stage-enter-forward_160ms_ease-out]',
  backward: 'animate-[stage-enter-backward_160ms_ease-out]',
}

function ignoreScrollNeed() {
  return undefined
}

export function StageSlide({ entry, isCurrent, fontBias, enterDirection, isAutoScrolling, onScrollNeedChange, onAutoScrollStop }: StageSlideProps) {
  const visibilityClassName = isCurrent ? '' : 'invisible'
  const animationClassName = isCurrent && enterDirection ? ENTER_ANIMATION_CLASS_NAMES[enterDirection] : ''
  return (
    <section
      aria-hidden={!isCurrent}
      aria-label={isCurrent ? 'Música atual' : undefined}
      className={`absolute inset-0 ${visibilityClassName} ${animationClassName}`}
    >
      {entry.kind === 'break' && <StageBreak label={entry.label} />}
      {entry.kind === 'song' && entry.song && (
        <StageSheet
          song={entry.song}
          transposeOffset={entry.transposeOffset}
          capo={entry.capo}
          simplify={entry.simplify}
          fontBias={isCurrent ? fontBias : 0}
          scrollSpeed={entry.scrollSpeed}
          isAutoScrolling={isCurrent && isAutoScrolling}
          onScrollNeedChange={isCurrent ? onScrollNeedChange : ignoreScrollNeed}
          onAutoScrollStop={onAutoScrollStop}
        />
      )}
    </section>
  )
}
