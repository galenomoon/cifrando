export type PersistedToggle = {
  read: () => boolean
  toggle: () => void
  subscribe: (listener: () => void) => () => void
}

function readStoredFlag(storageKey: string, defaultValue: boolean) {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored === null) return defaultValue
    return stored === 'true'
  } catch {
    return defaultValue
  }
}

function storeFlag(storageKey: string, value: boolean) {
  try {
    localStorage.setItem(storageKey, String(value))
  } catch {
    return
  }
}

export function createPersistedToggle(storageKey: string, defaultValue: boolean): PersistedToggle {
  const listeners = new Set<() => void>()
  let value = readStoredFlag(storageKey, defaultValue)
  return {
    read: () => value,
    toggle() {
      value = !value
      storeFlag(storageKey, value)
      listeners.forEach(notify => notify())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
