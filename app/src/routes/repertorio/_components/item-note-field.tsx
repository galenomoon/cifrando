import { useState } from 'react'
import { updateSetlistItem } from '../../../database/setlists-repository'

type ItemNoteFieldProps = {
  itemId: string
  note: string
}

export function ItemNoteField({ itemId, note }: ItemNoteFieldProps) {
  const [isEditing, setIsEditing] = useState(false)
  if (isEditing) {
    return (
      <input
        autoFocus
        aria-label="Nota desta música no show"
        defaultValue={note}
        placeholder="ex.: começa só voz"
        onBlur={event => {
          updateSetlistItem(itemId, { note: event.target.value.trim() })
          setIsEditing(false)
        }}
        onKeyDown={event => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
        className="mt-1 w-full rounded-md border border-border bg-surface-secondary px-2 py-1 text-[12.5px] outline-none focus:border-accent"
      />
    )
  }
  return (
    <button type="button" onClick={() => setIsEditing(true)} className="mt-0.5 block text-left text-[12.5px] text-text-faint italic hover:text-text-muted">
      {note || '+ nota'}
    </button>
  )
}
