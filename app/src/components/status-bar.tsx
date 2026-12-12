import { useOpenSong } from '../hooks/use-open-song'
import { MidiSyncStatus } from './midi-sync-status'
import { StatusBarSongControls } from './status-bar-song-controls'
import { SyncIndicator } from './sync-indicator'
import { describeAppVersion } from '../utils/describe-app-version'
import { readAppVersion } from '../utils/read-app-version'

export function StatusBar() {
  const openSong = useOpenSong()
  return (
    <footer className="col-span-full hidden items-center gap-1 border-t border-border bg-surface-secondary px-4 text-[11.5px] font-medium whitespace-nowrap text-text-faint md:flex">
      <SyncIndicator />
      <span className="flex-1" />
      <MidiSyncStatus />
      {openSong && <StatusBarSongControls song={openSong} />}
      <span className="ml-2">⌘K buscar</span>
      <span className="ml-3 font-mono text-[10.5px] opacity-70" title={describeAppVersion()}>{readAppVersion()}</span>
    </footer>
  )
}
