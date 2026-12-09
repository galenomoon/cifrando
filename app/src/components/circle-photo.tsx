import { useState } from 'react'
import type { ReactNode } from 'react'

type CirclePhotoProps = {
  source: string | null
  label: string
  sizeClassName: string
  fallback: ReactNode
}

export function CirclePhoto({ source, label, sizeClassName, fallback }: CirclePhotoProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null)
  const hasPhoto = Boolean(source) && failedSource !== source
  return (
    <span title={label} className={`grid aspect-square shrink-0 place-items-center overflow-hidden rounded-full bg-surface-hover text-text-faint ${sizeClassName}`}>
      {hasPhoto && (
        <img src={source!} alt={label} loading="lazy" referrerPolicy="no-referrer" draggable={false} onError={() => setFailedSource(source)} className="size-full object-cover" />
      )}
      {!hasPhoto && fallback}
    </span>
  )
}
