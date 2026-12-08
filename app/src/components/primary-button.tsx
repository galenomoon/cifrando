import type { ButtonHTMLAttributes } from 'react'

type PrimaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

const VARIANT_CLASS_NAMES = {
  primary: 'bg-interactive text-on-interactive hover:brightness-110',
  secondary: 'bg-surface-hover text-text hover:bg-surface-active',
}

export function PrimaryButton({ variant = 'primary', className = '', type = 'button', ...buttonProps }: PrimaryButtonProps) {
  return (
    <button
      type={type}
      className={`flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-semibold disabled:opacity-60 ${VARIANT_CLASS_NAMES[variant]} ${className}`}
      {...buttonProps}
    />
  )
}
