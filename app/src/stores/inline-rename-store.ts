const listeners = new Set<() => void>()
let renamingKey: string | null = null

function notifyListeners() {
  listeners.forEach(notify => notify())
}

export function startInlineRename(key: string) {
  renamingKey = key
  notifyListeners()
}

export function stopInlineRename() {
  renamingKey = null
  notifyListeners()
}

export function readInlineRenameKey() {
  return renamingKey
}

export function subscribeToInlineRename(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
