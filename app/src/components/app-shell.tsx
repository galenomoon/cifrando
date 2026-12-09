import { Outlet } from 'react-router'
import { useGlobalShortcuts } from '../hooks/use-global-shortcuts'
import { useInspectorVisibility } from '../hooks/use-inspector-visibility'
import { useOpenSong } from '../hooks/use-open-song'
import { AccountDialogHost } from './account-dialog-host'
import { BottomTabs } from './bottom-tabs'
import { Ribbon } from './ribbon'
import { Sidebar } from './sidebar'
import { SongMenuHost } from './song-menu-host'
import { SongInspector } from './song-inspector'
import { StatusBar } from './status-bar'
import { TabBar } from './tab-bar'
import { ToastViewport } from './toast-viewport'

export function AppShell() {
  useGlobalShortcuts()
  const openSong = useOpenSong()
  const isInspectorVisible = useInspectorVisibility()

  return (
    <div className="flex h-full flex-col md:grid md:grid-cols-[46px_256px_minmax(0,1fr)_auto] md:grid-rows-[minmax(0,1fr)_26px]">
      <Ribbon />
      <Sidebar />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col pt-[var(--safe-area-inset-top,env(safe-area-inset-top))]">
        <TabBar />
        <div data-scroll-container className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
      {openSong && isInspectorVisible ? <SongInspector song={openSong} /> : <div className="hidden md:block" />}
      <StatusBar />
      <BottomTabs />
      <ToastViewport />
      <AccountDialogHost />
      <SongMenuHost />
    </div>
  )
}
