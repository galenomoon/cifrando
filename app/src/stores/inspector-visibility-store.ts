const STORAGE_KEY = 'cifrando:inspector-visible'
const listeners = new Set<() => void>()

function readStoredVisibility(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

let isInspectorVisible = readStoredVisibility()

export function readInspectorVisibility() {
  return isInspectorVisible
}

function persistVisibility(visible: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, String(visible))
  } catch {
    return
  }
}

export function toggleInspectorVisibility() {
  isInspectorVisible = !isInspectorVisible
  persistVisibility(isInspectorVisible)
  listeners.forEach(notify => notify())
}

export function subscribeToInspectorVisibility(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
