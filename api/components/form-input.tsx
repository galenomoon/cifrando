'use client'

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  icon?: ReactNode
  error?: boolean
}

export const FormInput = forwardRef<HTMLInputElement, Props>(
  ({ icon, error, ...props }, ref) => (
    <div
      className={`flex items-center gap-3 rounded-full px-5 py-4 border transition-colors duration-200 focus-within:border-[#2DDBFE] ${
        error ? 'border-[#e06c75]' : 'border-[#E1E1E166]'
      }`}
    >
      {icon && (
        <span className="shrink-0" style={{ color: 'rgba(225, 225, 225, 0.4)' }}>
          {icon}
        </span>
      )}
      <input
        ref={ref}
        className="flex-1 bg-transparent text-white placeholder-[#E1E1E166] text-sm focus:outline-none"
        {...props}
      />
    </div>
  )
)
FormInput.displayName = 'FormInput'
