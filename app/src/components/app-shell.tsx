import { Outlet } from 'react-router'
import { useGlobalShortcuts } from '../hooks/use-global-shortcuts'
import { BottomTabs } from './bottom-tabs'
import { Ribbon } from './ribbon'
import { Sidebar } from './sidebar'
import { StatusBar } from './status-bar'

export function AppShell() {
  useGlobalShortcuts()

  return (
    <div className="flex h-full flex-col md:grid md:grid-cols-[46px_256px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)_26px]">
      <Ribbon />
      <Sidebar />
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <StatusBar />
      <BottomTabs />
    </div>
  )
}
