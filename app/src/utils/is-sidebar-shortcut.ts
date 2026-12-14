export function isSidebarShortcut(event: KeyboardEvent) {
  if (event.key === '\\') return true
  return event.shiftKey && event.key.toLowerCase() === 'b'
}
