type SongThumbProps = {
  title: string
}

function computeTitleHue(title: string) {
  return [...title].reduce((sum, character) => sum + character.charCodeAt(0), 0) * 37 % 360
}

function extractInitials(title: string) {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')
}

export function SongThumb({ title }: SongThumbProps) {
  const hue = computeTitleHue(title)
  return (
    <span
      aria-hidden
      className="grid aspect-square size-10 shrink-0 place-items-center rounded-full font-mono text-[13px] font-bold"
      style={{ background: `hsl(${hue} 22% 30% / 0.55)`, color: `hsl(${hue} 40% 82%)` }}
    >
      {extractInitials(title)}
    </span>
  )
}
