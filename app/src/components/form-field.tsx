import type { InputHTMLAttributes } from 'react'

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  name: string
  errorMessage?: string
}

export function FormField({ label, name, errorMessage, ...inputProps }: FormFieldProps) {
  const errorId = `${name}-erro`
  return (
    <div className="mb-3.5 flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5">
        <span className="text-[12px] font-medium text-text-faint">{label}</span>
        <input
          name={name}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : undefined}
          className="h-11 rounded-lg border border-border bg-surface-secondary px-3 text-[15px] outline-none focus:border-accent aria-[invalid=true]:border-danger"
          {...inputProps}
        />
      </label>
      {errorMessage && (
        <span id={errorId} role="alert" className="text-[12.5px] leading-snug text-danger">
          {errorMessage}
        </span>
      )}
    </div>
  )
}
