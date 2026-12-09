import { useState } from 'react'
import Cropper from 'react-easy-crop'
import type { Area, Point } from 'react-easy-crop'
import { PrimaryButton } from '../primary-button'

type ProfilePhotoCropperProps = {
  source: string
  isSaving: boolean
  onCancel: () => void
  onConfirm: (area: Area) => void
}

const MINIMUM_ZOOM = 1
const MAXIMUM_ZOOM = 4

export function ProfilePhotoCropper({ source, isSaving, onCancel, onConfirm }: ProfilePhotoCropperProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(MINIMUM_ZOOM)
  const [area, setArea] = useState<Area | null>(null)

  return (
    <div>
      <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-xl bg-black">
        <Cropper
          image={source}
          crop={crop}
          zoom={zoom}
          minZoom={MINIMUM_ZOOM}
          maxZoom={MAXIMUM_ZOOM}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_croppedArea, croppedAreaPixels) => setArea(croppedAreaPixels)}
        />
      </div>
      <p className="mt-2 text-center text-[12.5px] text-text-faint">Arraste para enquadrar · pinça ou barra para aproximar</p>
      <input
        type="range"
        aria-label="Aproximar foto"
        min={MINIMUM_ZOOM}
        max={MAXIMUM_ZOOM}
        step={0.01}
        value={zoom}
        onChange={event => setZoom(Number(event.target.value))}
        className="mt-2 h-11 w-full accent-interactive"
      />
      <div className="flex gap-2">
        <PrimaryButton variant="secondary" className="flex-1" disabled={isSaving} onClick={onCancel}>
          Cancelar
        </PrimaryButton>
        <PrimaryButton className="flex-1" disabled={!area || isSaving} onClick={() => area && onConfirm(area)}>
          {isSaving ? 'Salvando…' : 'Salvar foto'}
        </PrimaryButton>
      </div>
    </div>
  )
}
