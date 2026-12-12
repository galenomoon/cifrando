type SwitchToggleProps = {
  label: string
  isOn: boolean
  onToggle: () => void
}

export function SwitchToggle({ label, isOn, onToggle }: SwitchToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={isOn}
      onClick={onToggle}
      className={`relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors ${isOn ? 'bg-interactive' : 'bg-surface-active'}`}
    >
      <span className={`absolute top-[3px] left-[3px] size-5 rounded-full bg-on-interactive transition-transform ${isOn ? 'translate-x-[18px]' : ''}`} />
    </button>
  )
}
