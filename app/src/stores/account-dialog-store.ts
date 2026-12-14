export type AccountMode = 'sign-in' | 'sign-up'

export type AccountDialogRequest = {
  reason: string | null
  onSignedIn: (() => void) | null
  initialMode: AccountMode
}

const listeners = new Set<() => void>()
let currentRequest: AccountDialogRequest | null = null

export function openAccountDialog(reason: string | null = null, onSignedIn: (() => void) | null = null, initialMode: AccountMode = 'sign-in') {
  currentRequest = { reason, onSignedIn, initialMode }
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
