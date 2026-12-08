import { AccountButton } from './account-button'

type PageHeaderProps = {
  title: string
  description: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="flex items-start gap-3 pt-6 pb-3.5 md:pt-8">
      <div className="min-w-0 flex-1">
        <h1 className="m-0 text-[26px] font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-[13px] text-text-faint">{description}</p>
      </div>
      <AccountButton className="md:hidden" />
    </header>
  )
}
