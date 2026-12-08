const EVENT_DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

export function formatEventDate(eventDate: string | null) {
  if (!eventDate) return 'sem data'
  return EVENT_DATE_FORMATTER.format(new Date(`${eventDate}T00:00:00Z`))
}
