import { type ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'destructive'
}

export function FormButton({ children, variant = 'primary', className, ...props }: Props) {
  const base = 'w-full py-5 rounded-full text-base font-bold transition-all duration-150 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed touch-manipulation'
  const variants = {
    primary:     'bg-[#2DDBFE] text-[#1F1F1F]',
    secondary:   'bg-[#2A2A2A] text-[#585757] hover:text-[#c8cdd6]',
    destructive: 'border border-red-500/40 text-red-400 hover:bg-red-500/10',
  }
  return (
    <button className={`${base} ${variants[variant]}${className ? ` ${className}` : ''}`} {...props}>
      {children}
    </button>
  )
}
