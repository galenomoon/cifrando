import { listValidMediaLinks } from '@cifrando/core'
import { ExternalLink, X } from 'lucide-react'
import { useState } from 'react'
import { MEDIA_PLATFORM_LABELS } from '../../constants/media-platform-labels'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { resolvePlayerUrl } from '../../utils/resolve-player-url'

type MediaPlayerPanelProps = {
  songTitle: string
  mediaLinks: string[]
  onClose: () => void
}

export function MediaPlayerPanel({ songTitle, mediaLinks, onClose }: MediaPlayerPanelProps) {
  const links = listValidMediaLinks(mediaLinks)
  const [selectedUrl, setSelectedUrl] = useState(links[0]?.url)
  const selectedLink = links.find(link => link.url === selectedUrl) ?? links[0]
  if (!selectedLink) return null
  const isVideo = selectedLink.platform === 'youtube'

  return (
    <section
      aria-label={`Ouvir ${songTitle}`}
      className="fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 overflow-hidden rounded-xl border border-border bg-surface-secondary shadow-2xl md:inset-x-auto md:right-4 md:bottom-10 md:w-[360px]"
    >
      <div className="flex items-center gap-1 px-2 py-1.5">
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
          {links.map((link, index) => (
            <button
              key={link.url}
              type="button"
              aria-pressed={link.url === selectedLink.url}
              onClick={() => setSelectedUrl(link.url)}
              className={`h-7 shrink-0 rounded-md px-2 text-[12px] ${link.url === selectedLink.url ? 'bg-surface-active text-text' : 'text-text-muted hover:bg-surface-hover'}`}
            >
              {MEDIA_PLATFORM_LABELS[link.platform]}
              {links.length > 1 && ` ${index + 1}`}
            </button>
          ))}
        </div>
        <a href={selectedLink.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir no ${MEDIA_PLATFORM_LABELS[selectedLink.platform]}`} className="grid size-8 place-items-center rounded-md text-text-muted hover:bg-surface-hover hover:text-text">
          <ExternalLink size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </a>
        <button type="button" aria-label="Fechar o player" onClick={onClose} className="grid size-8 place-items-center rounded-md text-text-muted hover:bg-surface-hover hover:text-text">
          <X size={16} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      </div>
      <iframe
        key={selectedLink.url}
        title={`${MEDIA_PLATFORM_LABELS[selectedLink.platform]}: ${songTitle}`}
        src={resolvePlayerUrl(selectedLink)}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className={`block w-full border-0 ${isVideo ? 'aspect-video' : 'h-[152px]'}`}
      />
    </section>
  )
}
