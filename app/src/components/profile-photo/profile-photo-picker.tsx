import { Camera, ImageUp } from 'lucide-react'
import { useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { PhotoPickerButton } from './photo-picker-button'

type ProfilePhotoPickerProps = {
  onPick: (file: File) => void
}

export function ProfilePhotoPicker({ onPick }: ProfilePhotoPickerProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false)

  function pickFromInput(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) onPick(file)
  }

  function pickFromDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDraggingOver(false)
    const file = event.dataTransfer.files[0]
    if (file) onPick(file)
  }

  function allowDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDraggingOver(true)
  }

  const dropZoneClassName = isDraggingOver ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-faint'
  return (
    <div>
      <div
        onDragOver={allowDrop}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={pickFromDrop}
        className={`mb-2 hidden h-24 items-center justify-center rounded-xl border border-dashed text-[13px] md:flex ${dropZoneClassName}`}
      >
        Arraste uma foto para cá
      </div>
      <div className="flex gap-2">
        <PhotoPickerButton label="Tirar foto" capture="user" className="md:hidden" icon={<Camera size={16} strokeWidth={ICON_STROKE_WIDTH} />} onChange={pickFromInput} />
        <PhotoPickerButton label="Escolher da galeria" icon={<ImageUp size={16} strokeWidth={ICON_STROKE_WIDTH} />} onChange={pickFromInput} />
      </div>
    </div>
  )
}
