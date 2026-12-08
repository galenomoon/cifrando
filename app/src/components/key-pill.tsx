type KeyPillProps = {
  musicalKey: string
  isTransposed?: boolean
}

export function KeyPill({ musicalKey, isTransposed = false }: KeyPillProps) {
  if (!musicalKey) return null
  const colorClassName = isTransposed ? 'bg-accent/15 text-accent' : 'bg-surface-hover text-text-muted'
  return <span className={`rounded-md px-2 py-0.5 font-mono text-[11.5px] font-semibold ${colorClassName}`}>{musicalKey}</span>
}
