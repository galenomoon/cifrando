import { useSyncExternalStore } from 'react'
import { readMidiSyncState, subscribeToMidiSync } from '../stores/midi-sync-store'

export function useMidiSync() {
  return useSyncExternalStore(subscribeToMidiSync, readMidiSyncState)
}
