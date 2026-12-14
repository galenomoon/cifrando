import { SONG_VISIBILITIES } from '@cifrando/core'
import type { SongVisibility } from '@cifrando/core'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { SONG_VISIBILITY_DETAILS } from '../../constants/song-visibility-details'

type SongVisibilityOptionsProps = {
  value: SongVisibility
  onChange: (visibility: SongVisibility) => void
}

export function SongVisibilityOptions({ value, onChange }: SongVisibilityOptionsProps) {
  return (
    <div role="radiogroup" aria-label="Quem pode ver" className="flex flex-col gap-1">
      {SONG_VISIBILITIES.map(visibility => {
        const { label, description, icon: Icon } = SONG_VISIBILITY_DETAILS[visibility]
        const isSelected = visibility === value
        return (
          <button
            key={visibility}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(visibility)}
            className={`flex min-h-[56px] items-center gap-3 rounded-lg px-3 py-2 text-left ${isSelected ? 'bg-surface-hover' : 'hover:bg-surface-secondary'}`}
          >
            <Icon aria-hidden size={18} strokeWidth={ICON_STROKE_WIDTH} className={isSelected ? 'text-accent' : 'text-text-faint'} />
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-medium">{label}</span>
              <span className="block text-[12.5px] leading-snug text-text-faint">{description}</span>
            </span>
            <span aria-hidden className={`grid size-[18px] shrink-0 place-items-center rounded-full border-2 ${isSelected ? 'border-accent' : 'border-border'}`}>
              {isSelected && <span className="size-2 rounded-full bg-accent" />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
