const PREVIEW_LINES = [
  { kind: 'section', text: '[Refrão]' },
  { kind: 'chords', text: 'G        D/F#      Em7' },
  { kind: 'lyrics', text: 'Toca de novo aquela do começo' },
  { kind: 'chords', text: 'C9              D4   D' },
  { kind: 'lyrics', text: 'Que o palco inteiro canta junto' },
]

const LINE_CLASS_NAMES: Record<string, string> = {
  section: 'text-text-faint',
  chords: 'font-bold text-accent',
  lyrics: 'text-text',
}

export function ChordSheetPreview() {
  return (
    <figure aria-label="Exemplo de cifra" className="overflow-hidden rounded-xl border border-border bg-surface-secondary shadow-2xl shadow-black/20">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="text-[13px] font-medium text-text-muted">Aquela do começo</span>
        <span className="rounded-md bg-surface-hover px-2 py-0.5 font-mono text-[12px] text-accent">Tom: G</span>
      </div>
      <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-7 md:text-[14px]">
        {PREVIEW_LINES.map(line => (
          <div key={line.text} className={LINE_CLASS_NAMES[line.kind]}>
            {line.text}
          </div>
        ))}
      </pre>
    </figure>
  )
}
