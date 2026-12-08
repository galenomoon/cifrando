type PageHeaderProps = {
  title: string
  description: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="pt-6 pb-3.5 md:pt-8">
      <h1 className="m-0 text-[26px] font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-[13px] text-text-faint">{description}</p>
    </header>
  )
}
