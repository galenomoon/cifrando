type AudienceSongProps = {
  position: number
  title: string
  artist: string
  lyrics: string
}

export function AudienceSong({ position, title, artist, lyrics }: AudienceSongProps) {
  return (
    <article aria-label={title} className="border-b border-border py-8 last:border-b-0">
      <p className="font-mono text-[12px] text-text-faint">{position}</p>
      <h2 className="text-[24px] leading-tight font-semibold tracking-tight">{title}</h2>
      {artist && <p className="mt-0.5 text-[13.5px] text-text-faint">{artist}</p>}
      {lyrics && <p className="mt-4 text-[18px] leading-relaxed whitespace-pre-wrap">{lyrics}</p>}
      {!lyrics && <p className="mt-4 text-[14px] text-text-faint italic">Letra não disponível.</p>}
    </article>
  )
}
