import { useState } from 'react'
import type { FormEvent } from 'react'
import { useFocusWhenVisible } from '../hooks/use-focus-when-visible'
import { PrimaryButton } from './primary-button'
import { SheetDialog } from './sheet-dialog'

type RenameDialogProps = {
  title: string
  fieldLabel: string
  currentName: string
  onSave: (name: string) => Promise<unknown>
  onClose: () => void
}

export function RenameDialog({ title, fieldLabel, currentName, onSave, onClose }: RenameDialogProps) {
  const [name, setName] = useState(currentName)
  const trimmedName = name.trim()
  const inputRef = useFocusWhenVisible<HTMLInputElement>()

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSave(trimmedName)
    onClose()
  }

  return (
    <SheetDialog title={title} onClose={onClose}>
      <form onSubmit={saveName} className="mt-3 flex flex-col gap-3">
        <input
          aria-label={fieldLabel}
          value={name}
          ref={inputRef}
          onFocus={event => event.target.select()}
          onChange={event => setName(event.target.value)}
          className="h-11 rounded-lg border border-border bg-surface-secondary px-3 text-[14px] outline-none focus:border-accent"
        />
        <PrimaryButton type="submit" disabled={!trimmedName}>
          Salvar
        </PrimaryButton>
      </form>
    </SheetDialog>
  )
}
