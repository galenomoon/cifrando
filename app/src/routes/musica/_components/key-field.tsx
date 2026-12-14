import { detectKeyCandidates, isAutomaticKey } from '@cifrando/core'

type KeyFieldProps = {
  value: string
  content: string
  className: string
  onChange: (key: string) => void
}

export function KeyField({ value, content, className, onChange }: KeyFieldProps) {
  const isAutomatic = isAutomaticKey(value, content)
  const alternativeKey = isAutomatic ? detectKeyCandidates(content)[1] : undefined
  return (
    <span className="flex items-center gap-1">
      <label className="flex items-center gap-1">
        tom
        <input aria-label="Tom original" value={value} placeholder="?" onChange={event => onChange(event.target.value.trim())} className={`${className} w-12 font-mono`} />
      </label>
      {isAutomatic && value && <span className="text-[11.5px] text-text-faint">pelos acordes</span>}
      {alternativeKey && (
        <button type="button" aria-label={`Usar o tom ${alternativeKey}`} onClick={() => onChange(alternativeKey)} className="rounded px-1 text-[11.5px] text-accent hover:bg-surface-hover">
          ou {alternativeKey}?
        </button>
      )}
    </span>
  )
}
