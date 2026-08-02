import { BottomNav } from '../_components/bottom-nav'
import { TabsHeader } from '../_components/tabs-header'

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#1F1F1F' }}>
      <TabsHeader />
      <main className="flex-1 overflow-auto pb-28">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
