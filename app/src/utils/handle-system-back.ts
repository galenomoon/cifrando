const OPEN_OVERLAY_SELECTOR = '[role="dialog"], [role="menu"]'

export function hasOpenOverlay() {
  return document.querySelector(OPEN_OVERLAY_SELECTOR) !== null
}

export function closeTopOverlay() {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
}

export function handleSystemBack(canGoBack: boolean, minimizeApp: () => void) {
  if (hasOpenOverlay()) return closeTopOverlay()
  if (canGoBack) return window.history.back()
  minimizeApp()
}
