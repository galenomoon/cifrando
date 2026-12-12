import { useState } from 'react'
import type { FormEvent } from 'react'
import { updateSetlist } from '../database/setlists-repository'
import { PrimaryButton } from './primary-button'
import { SheetDialog } from './sheet-dialog'

type RenameSetlistDialogProps = {
  setlistId: string
  setlistName: string
  onClose: () => void
}

export function RenameSetlistDialog({ setlistId, setlistName, onClose }: RenameSetlistDialogProps) {
  const [name, setName] = useState(setlistName)
  const trimmedName = name.trim()

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!trimmedName) return
    await updateSetlist(setlistId, { name: trimmedName })
    onClose()
  }

  return (
    <SheetDialog title="Renomear repertório" onClose={onClose}>
      <form onSubmit={saveName} className="mt-3 flex flex-col gap-3">
        <input
          aria-label="Nome do repertório"
          value={name}
          autoFocus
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
