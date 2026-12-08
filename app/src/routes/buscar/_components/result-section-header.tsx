import type { ReactNode } from 'react'

type ResultSectionHeaderProps = {
  title: string
  aside?: ReactNode
}

export function ResultSectionHeader({ title, aside }: ResultSectionHeaderProps) {
  return (
    <div className="mt-5 flex items-center justify-between px-0.5 pb-1.5 text-[11px] font-semibold tracking-wider text-text-faint uppercase">
      <h2>{title}</h2>
      {aside}
    </div>
  )
}
