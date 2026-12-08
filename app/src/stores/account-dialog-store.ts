export type AccountDialogRequest = {
  reason: string | null
  onSignedIn: (() => void) | null
}

const listeners = new Set<() => void>()
let currentRequest: AccountDialogRequest | null = null

export function openAccountDialog(reason: string | null = null, onSignedIn: (() => void) | null = null) {
  currentRequest = { reason, onSignedIn }
  listeners.forEach(notify => notify())
}

export function closeAccountDialog() {
  currentRequest = null
  listeners.forEach(notify => notify())
}

export function readAccountDialogRequest() {
  return currentRequest
}

export function subscribeToAccountDialog(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
