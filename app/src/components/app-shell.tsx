import { Fragment, useRef } from 'react'
import { Outlet } from 'react-router'
import { useFloatingWindow } from '../hooks/use-floating-window'
import { useGlobalShortcuts } from '../hooks/use-global-shortcuts'
import { useInspectorVisibility } from '../hooks/use-inspector-visibility'
import { useOpenSong } from '../hooks/use-open-song'
import { usePageRefreshCount } from '../hooks/use-page-refresh-count'
import { usePullToRefresh } from '../hooks/use-pull-to-refresh'
import { useSidebarVisibility } from '../hooks/use-sidebar-visibility'
import { useTabShortcuts } from '../hooks/use-tab-shortcuts'
import { AccountDialogHost } from './account-dialog-host'
import { BottomTabs } from './bottom-tabs'
import { FloatingWindowBar } from './floating-window-bar'
import { IosInstallBanner } from './ios-install-banner'
import { PullToRefreshIndicator } from './pull-to-refresh-indicator'
import { Ribbon } from './ribbon'
import { Sidebar } from './sidebar'
import { SongMenuHost } from './song-menu-host'
import { SongInspector } from './song-inspector'
import { StatusBar } from './status-bar'
import { TabBar } from './tab-bar'
import { ToastViewport } from './toast-viewport'

export function AppShell() {
  useGlobalShortcuts()
  useTabShortcuts()
  const openSong = useOpenSong()
  const isInspectorVisible = useInspectorVisibility()
  const isSidebarVisible = useSidebarVisibility()
  const isFloating = useFloatingWindow()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const { pullDistance, isRefreshing } = usePullToRefresh(scrollContainerRef)
  const pageRefreshCount = usePageRefreshCount()

  return (
    <div
      className={`flex h-full flex-col md:grid md:grid-rows-[minmax(0,1fr)_26px] ${isSidebarVisible ? 'md:grid-cols-[46px_256px_minmax(0,1fr)_auto]' : 'md:grid-cols-[46px_minmax(0,1fr)_auto]'}`}
    >
      <Ribbon />
      {isSidebarVisible && <Sidebar />}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col pt-[var(--safe-area-inset-top,env(safe-area-inset-top))]">
        {isFloating && <FloatingWindowBar />}
        <TabBar />
        <div className="relative flex min-h-0 flex-1 flex-col">
          <PullToRefreshIndicator pullDistance={pullDistance} isRefreshing={isRefreshing} />
          <div ref={scrollContainerRef} data-scroll-container className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
            <Fragment key={pageRefreshCount}>
              <Outlet />
            </Fragment>
          </div>
        </div>
      </main>
      {openSong && isInspectorVisible ? <SongInspector song={openSong} /> : <div className="hidden md:block" />}
      <StatusBar />
      {!isFloating && !openSong && <BottomTabs />}
      <IosInstallBanner />
      <ToastViewport />
      <AccountDialogHost />
      <SongMenuHost />
    </div>
  )
}
