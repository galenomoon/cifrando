export function requestStageFullscreen() {
  const root = document.documentElement
  if (!root.requestFullscreen || document.fullscreenElement) return
  root.requestFullscreen().catch(() => undefined)
}
