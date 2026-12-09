import type { ReactNode } from 'react'
import { AccountButton } from './account-button'

type PageHeaderProps = {
  title: string
  description: string
  action?: ReactNode
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="pt-4 pb-3 md:pt-8 md:pb-3.5">
      <div className="flex items-center gap-2">
        <h1 className="m-0 min-w-0 flex-1 truncate text-[26px] font-semibold tracking-tight">{title}</h1>
        {action}
        <AccountButton className="shrink-0 md:hidden" />
      </div>
      <p className="mt-1 text-[13px] text-text-faint">{description}</p>
    </header>
  )
}
