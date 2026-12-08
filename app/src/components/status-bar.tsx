import { useOpenSong } from '../hooks/use-open-song'
import { StatusBarSongControls } from './status-bar-song-controls'
import { SyncIndicator } from './sync-indicator'

export function StatusBar() {
  const openSong = useOpenSong()
  return (
    <footer className="col-span-4 hidden items-center gap-1 border-t border-border bg-surface-secondary px-4 text-[11.5px] font-medium whitespace-nowrap text-text-faint md:flex">
      <SyncIndicator />
      <span className="flex-1" />
      {openSong && <StatusBarSongControls song={openSong} />}
      <span className="ml-2">⌘K buscar</span>
    </footer>
  )
}
