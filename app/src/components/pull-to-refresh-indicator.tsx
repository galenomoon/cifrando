import { RefreshCw } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { PULL_REFRESH_THRESHOLD_PX } from '../utils/compute-pull-distance'

type PullToRefreshIndicatorProps = {
  pullDistance: number
  isRefreshing: boolean
}

const INDICATOR_SIZE_PX = 36

export function PullToRefreshIndicator({ pullDistance, isRefreshing }: PullToRefreshIndicatorProps) {
  if (pullDistance === 0 && !isRefreshing) return null
  const progress = Math.min(pullDistance / PULL_REFRESH_THRESHOLD_PX, 1)
  return (
    <div
      role="status"
      aria-label={isRefreshing ? 'Atualizando a página' : 'Solte para atualizar'}
      className="pointer-events-none absolute top-0 left-1/2 z-20 grid place-items-center rounded-full border border-border bg-surface-secondary text-accent shadow-lg"
      style={{
        width: INDICATOR_SIZE_PX,
        height: INDICATOR_SIZE_PX,
        opacity: Math.max(progress, 0.25),
        transform: `translate(-50%, ${pullDistance - INDICATOR_SIZE_PX}px)`,
        transition: pullDistance === 0 || isRefreshing ? 'transform 200ms ease-out' : 'none',
      }}
    >
      <RefreshCw size={18} strokeWidth={ICON_STROKE_WIDTH} className={isRefreshing ? 'animate-spin' : ''} style={isRefreshing ? undefined : { transform: `rotate(${progress * 270}deg)` }} />
    </div>
  )
}
