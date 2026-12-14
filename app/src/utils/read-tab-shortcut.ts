export type TabShortcut = { kind: 'close' } | { kind: 'reopen' } | { kind: 'create' } | { kind: 'select'; position: number } | { kind: 'cycle'; step: 1 | -1 }

const LAST_TAB_POSITION = -1
const NEXT_TAB: TabShortcut = { kind: 'cycle', step: 1 }
const PREVIOUS_TAB: TabShortcut = { kind: 'cycle', step: -1 }

function readTabPosition(key: string): TabShortcut | null {
  if (!/^[1-9]$/.test(key)) return null
  if (key === '9') return { kind: 'select', position: LAST_TAB_POSITION }
  return { kind: 'select', position: Number(key) - 1 }
}

function readArrowShortcut(event: KeyboardEvent): TabShortcut | null {
  if (event.shiftKey) return null
  if (event.key === 'ArrowRight') return NEXT_TAB
  if (event.key === 'ArrowLeft') return PREVIOUS_TAB
  return null
}

function readShiftedShortcut(event: KeyboardEvent): TabShortcut | null {
  if (event.key.toLowerCase() === 't') return { kind: 'reopen' }
  if (event.code === 'BracketRight') return NEXT_TAB
  if (event.code === 'BracketLeft') return PREVIOUS_TAB
  return null
}

export function readTabShortcut(event: KeyboardEvent): TabShortcut | null {
  if (event.ctrlKey && event.key === 'Tab') return event.shiftKey ? PREVIOUS_TAB : NEXT_TAB
  if (!(event.metaKey || event.ctrlKey)) return null
  if (event.altKey) return readArrowShortcut(event)
  if (event.shiftKey) return readShiftedShortcut(event)
  const key = event.key.toLowerCase()
  if (key === 'w') return { kind: 'close' }
  if (key === 't') return { kind: 'create' }
  return readTabPosition(key)
}
