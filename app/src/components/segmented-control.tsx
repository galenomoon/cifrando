type SegmentedOption<Value extends string> = {
  value: Value
  label: string
}

type SegmentedControlProps<Value extends string> = {
  label: string
  options: SegmentedOption<Value>[]
  value: Value
  onChange: (value: Value) => void
}

export function SegmentedControl<Value extends string>({ label, options, value, onChange }: SegmentedControlProps<Value>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex h-9 shrink-0 items-center rounded-lg bg-surface-hover p-0.5">
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={`h-8 rounded-md px-2.5 text-[12.5px] ${option.value === value ? 'bg-surface text-text shadow-sm' : 'text-text-muted'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
