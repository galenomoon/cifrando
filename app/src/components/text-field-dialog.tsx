import { useState } from 'react'
import type { FormEvent } from 'react'
import { useFocusWhenVisible } from '../hooks/use-focus-when-visible'
import { PrimaryButton } from './primary-button'
import { SheetDialog } from './sheet-dialog'

type TextFieldDialogProps = {
  title: string
  fieldLabel: string
  initialValue: string
  placeholder?: string
  isEmptyAllowed?: boolean
  onSave: (value: string) => Promise<unknown>
  onClose: () => void
}

export function TextFieldDialog({ title, fieldLabel, initialValue, placeholder, isEmptyAllowed = false, onSave, onClose }: TextFieldDialogProps) {
  const [value, setValue] = useState(initialValue)
  const trimmedValue = value.trim()
  const inputRef = useFocusWhenVisible<HTMLInputElement>()

  async function saveValue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSave(trimmedValue)
    onClose()
  }

  return (
    <SheetDialog title={title} onClose={onClose}>
      <form onSubmit={saveValue} className="mt-3 flex flex-col gap-3">
        <input
          aria-label={fieldLabel}
          value={value}
          placeholder={placeholder}
          ref={inputRef}
          onFocus={event => event.target.select()}
          onChange={event => setValue(event.target.value)}
          className="h-11 rounded-lg border border-border bg-surface-secondary px-3 text-[14px] outline-none focus:border-accent"
        />
        <PrimaryButton type="submit" disabled={!trimmedValue && !isEmptyAllowed}>
          Salvar
        </PrimaryButton>
      </form>
    </SheetDialog>
  )
}
