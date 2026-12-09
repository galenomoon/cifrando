import type { ReactNode } from 'react'

type SettingRowProps = {
  label: string
  hint?: string
  children: ReactNode
}

export function SettingRow({ label, hint, children }: SettingRowProps) {
  return (
    <div className="flex min-h-[52px] items-center gap-3 border-b border-border py-1.5 last:border-b-0">
      <div className="min-w-0 flex-1">
        <div className="text-[15px] md:text-[14px]">{label}</div>
        {hint && <div className="text-[12.5px] text-text-faint">{hint}</div>}
      </div>
      {children}
    </div>
  )
}
