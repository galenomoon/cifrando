export const PULL_REFRESH_THRESHOLD_PX = 64
const MAXIMUM_PULL_PX = 104
const PULL_RESISTANCE = 0.5

export function computePullDistance(dragDistance: number) {
  if (dragDistance <= 0) return 0
  return Math.min(dragDistance * PULL_RESISTANCE, MAXIMUM_PULL_PX)
}
