const lines: { type: 'chord' | 'lyric' | 'empty' | 'cursor'; content: string }[] = [
  { type: 'chord', content: 'G        Em       Am       D7' },
  { type: 'lyric', content: 'Aquarela do Brasil' },
  { type: 'chord', content: 'G        Em' },
  { type: 'lyric', content: 'Brasil, meu Brasil brasileiro' },
  { type: 'empty', content: '' },
  { type: 'chord', content: 'Am       D7' },
  { type: 'lyric', content: 'Meu mulato inzoneiro' },
  { type: 'empty', content: '' },
  { type: 'chord', content: 'G' },
  { type: 'cursor', content: '' },
]

export function ChordPreview() {
  return (
    <div className="border border-[#2a2e3d] rounded-sm overflow-hidden text-xs select-none">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#2a2e3d] bg-[#0f1117]">
        <div className="w-2 h-2 rounded-full bg-[#2a2e3d]" />
        <span className="text-[#545870] text-[10px] tracking-wide">aquarela.cifra</span>
      </div>
      <div className="px-4 py-4 bg-[#0b0e14]/80 space-y-0.5 font-mono">
        {lines.map((line, i) => (
          <div key={i} className="flex gap-4 leading-5">
            <span className="text-[#545870] text-[10px] w-4 shrink-0 text-right">{i + 1}</span>
            {line.type === 'chord' && (
              <span className="text-[#e8b84a]">{line.content}</span>
            )}
            {line.type === 'lyric' && (
              <span className="text-[#c8cdd6]/55">{line.content}</span>
            )}
            {line.type === 'empty' && (
              <span>&nbsp;</span>
            )}
            {line.type === 'cursor' && (
              <span className="inline-block w-[7px] h-[14px] bg-[#e8b84a] animate-pulse opacity-80" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
