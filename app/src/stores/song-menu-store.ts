export type InlineRenameTarget = {
  key: string
  hasMobileDialog: boolean
}

export type SongMenuRequest = {
  songId: string
  x: number
  y: number
  inlineRename?: InlineRenameTarget
}

const listeners = new Set<() => void>()
let currentRequest: SongMenuRequest | null = null

function notifyListeners() {
  listeners.forEach(notify => notify())
}

export function openSongMenu(request: SongMenuRequest) {
  currentRequest = request
  notifyListeners()
}

export function closeSongMenu() {
  currentRequest = null
  notifyListeners()
}

export function readSongMenuRequest() {
  return currentRequest
}

export function subscribeToSongMenu(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
