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
  const [loadedSource, setLoadedSource] = useState<string | null>(null)
  const hasPhoto = Boolean(source) && failedSource !== source
  const isLoaded = hasPhoto && loadedSource === source
  return (
    <span title={label} className={`relative grid aspect-square shrink-0 place-items-center overflow-hidden rounded-full bg-surface-hover text-text-faint ${sizeClassName}`}>
      {!isLoaded && fallback}
      {hasPhoto && (
        <img
          src={source!}
          alt={label}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onLoad={() => setLoadedSource(source)}
          onError={() => setFailedSource(source)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-200 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </span>
  )
}
