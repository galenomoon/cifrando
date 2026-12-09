const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000

function readStartOfDay(timestamp: number) {
  const date = new Date(timestamp)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

export function describeHistoryDay(openedAt: number, now = Date.now()) {
  const dayDistance = Math.round((readStartOfDay(now) - readStartOfDay(openedAt)) / DAY_IN_MILLISECONDS)
  if (dayDistance === 0) return 'Hoje'
  if (dayDistance === 1) return 'Ontem'
  return new Date(openedAt).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
}
