import type { PhysicalSize } from '@tauri-apps/api/dpi'

const FLOATING_WIDTH = 420
const FLOATING_HEIGHT = 680

let sizeBeforeFloating: PhysicalSize | null = null

export async function makeWindowFloat() {
  const { LogicalSize, getCurrentWindow } = await import('@tauri-apps/api/window')
  const appWindow = getCurrentWindow()
  sizeBeforeFloating = await appWindow.innerSize()
  await appWindow.setAlwaysOnTop(true)
  await appWindow.setVisibleOnAllWorkspaces(true)
  await appWindow.setSize(new LogicalSize(FLOATING_WIDTH, FLOATING_HEIGHT))
}

export async function restoreWindowFromFloating() {
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  const appWindow = getCurrentWindow()
  await appWindow.setAlwaysOnTop(false)
  await appWindow.setVisibleOnAllWorkspaces(false)
  if (sizeBeforeFloating) await appWindow.setSize(sizeBeforeFloating)
  sizeBeforeFloating = null
}
