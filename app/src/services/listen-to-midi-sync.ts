import { receiveMidiSyncMessage } from '../stores/midi-sync-store'
import { isDesktopShell } from '../utils/is-desktop-shell'

const MIDI_SYNC_EVENT = 'midi-sync-message'

export async function listenToMidiSync() {
  if (!isDesktopShell()) return
  const { listen } = await import('@tauri-apps/api/event')
  await listen<number[]>(MIDI_SYNC_EVENT, event => receiveMidiSyncMessage(event.payload))
}
