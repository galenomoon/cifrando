import type { ReactNode } from 'react'

type SettingsSectionProps = {
  title: string
  description?: string
  children: ReactNode
}

export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section aria-label={title} className="border-b border-border py-6 last:border-b-0">
      <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-[13px] leading-snug text-text-faint">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}
