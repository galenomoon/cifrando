import type { ReactNode } from 'react'

type SidebarGroupProps = {
  title: string
  children: ReactNode
}

export function SidebarGroup({ title, children }: SidebarGroupProps) {
  return (
    <section className="flex flex-col">
      <div className="px-3.5 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-text-faint uppercase">{title}</div>
      {children}
    </section>
  )
}
