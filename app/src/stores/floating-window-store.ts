import { makeWindowFloat, restoreWindowFromFloating } from '../services/floating-window'

const listeners = new Set<() => void>()
let isFloating = false

function changeFloating(nextIsFloating: boolean) {
  isFloating = nextIsFloating
  listeners.forEach(notify => notify())
}

export async function enterFloatingWindow() {
  await makeWindowFloat()
  changeFloating(true)
}

export async function leaveFloatingWindow() {
  await restoreWindowFromFloating()
  changeFloating(false)
}

export function readFloatingWindow() {
  return isFloating
}

export function subscribeToFloatingWindow(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
