import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { useFocusWhenVisible } from '../hooks/use-focus-when-visible'

type InlineRenameFieldProps = {
  label: string
  currentName: string
  className?: string
  onSave: (name: string) => Promise<unknown>
  onDone: () => void
}

export function InlineRenameField({ label, currentName, className = '', onSave, onDone }: InlineRenameFieldProps) {
  const hasFinishedRef = useRef(false)
  const inputRef = useFocusWhenVisible<HTMLInputElement>()

  async function finishRename(typedName: string) {
    if (hasFinishedRef.current) return
    hasFinishedRef.current = true
    const trimmedName = typedName.trim()
    if (trimmedName && trimmedName !== currentName) await onSave(trimmedName)
    onDone()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') return finishRename(event.currentTarget.value)
    if (event.key === 'Escape') return finishRename(currentName)
  }

  return (
    <input
      aria-label={label}
      defaultValue={currentName}
      ref={inputRef}
      onFocus={event => event.target.select()}
      onKeyDown={handleKeyDown}
      onBlur={event => finishRename(event.target.value)}
      onClick={event => event.stopPropagation()}
      className={`h-[26px] min-w-0 rounded border border-accent bg-surface px-1.5 text-[13.5px] text-text outline-none ${className}`}
    />
  )
}
