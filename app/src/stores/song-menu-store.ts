export type InlineRenameTarget = {
  key: string
  hasMobileDialog: boolean
}

export type SetlistItemNoteTarget = {
  itemId: string
  note: string
}

export type ReadingTarget = {
  title: string
  notesSongId: string | null
}

export type SongMenuTargets = {
  inlineRename?: InlineRenameTarget
  setlistItem?: SetlistItemNoteTarget
  reading?: ReadingTarget
}

export type SongMenuRequest = SongMenuTargets & {
  songId: string
  x: number
  y: number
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
