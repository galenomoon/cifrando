import type { ChangeEvent, ReactNode } from 'react'

type PhotoPickerButtonProps = {
  label: string
  icon: ReactNode
  capture?: 'user'
  className?: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export function PhotoPickerButton({ label, icon, capture, className = '', onChange }: PhotoPickerButtonProps) {
  return (
    <label className={`flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-surface-hover px-3 text-[14px] font-semibold hover:bg-surface-active focus-within:ring-1 focus-within:ring-accent ${className}`}>
      {icon}
      {label}
      <input type="file" accept="image/*" capture={capture} onChange={onChange} className="sr-only" />
    </label>
  )
}
