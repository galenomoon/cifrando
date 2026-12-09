export function isDesktopShell() {
  return '__TAURI_INTERNALS__' in window
}
