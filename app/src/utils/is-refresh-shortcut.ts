export function isRefreshShortcut(event: KeyboardEvent) {
  if (event.key === 'F5') return true
  return (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'r'
}
