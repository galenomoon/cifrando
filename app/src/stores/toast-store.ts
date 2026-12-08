export type Toast = {
  id: number
  message: string
}

const TOAST_DURATION_MS = 2200
const listeners = new Set<() => void>()
let currentToast: Toast | null = null
let nextToastId = 1

function notifyListeners() {
  listeners.forEach(notify => notify())
}

export function showToast(message: string) {
  const toast = { id: nextToastId++, message }
  currentToast = toast
  notifyListeners()
  setTimeout(() => {
    if (currentToast?.id !== toast.id) return
    currentToast = null
    notifyListeners()
  }, TOAST_DURATION_MS)
}

export function readCurrentToast() {
  return currentToast
}

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
