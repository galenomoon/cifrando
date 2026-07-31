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
    <div
      className="rounded-md overflow-hidden select-none"
      style={{
        boxShadow: '0 0 0 1px #2a2e3d, 0 20px 40px rgba(0,0,0,0.4)',
      }}
    >
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[#1a1e2c] bg-[#0d1018]">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#2a2e3d]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#2a2e3d]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#2a2e3d]" />
        </div>
        <div className="flex-1 flex justify-center">
          <div className="flex items-center gap-2 bg-[#0f1117] border border-[#2a2e3d] rounded px-3 py-1">
            <span className="text-[#2DDBFE] text-[9px] leading-none">◆</span>
            <span className="text-[#545870] text-[10px] tracking-wide font-mono">
              aquarela.cifra
            </span>
          </div>
        </div>
        <div className="w-[52px]" />
      </div>

      <div className="py-4 bg-[#0b0e14] font-mono text-xs">
        {lines.map((line, index) => (
          <div key={index} className="flex leading-[1.75rem] hover:bg-[#ffffff04]">
            <span className="text-[#2a2e3d] text-[10px] w-10 shrink-0 text-right pr-4 select-none">
              {index + 1}
            </span>
            <span className="flex-1 pr-4">
              {line.type === 'chord' && (
                <span className="text-[#2DDBFE]">{line.content}</span>
              )}
              {line.type === 'lyric' && (
                <span className="text-[#c8cdd6]/40">{line.content}</span>
              )}
              {line.type === 'empty' && <span>&nbsp;</span>}
              {line.type === 'cursor' && (
                <span
                  className="inline-block w-[7px] h-[14px] bg-[#2DDBFE] opacity-80"
                  style={{ animation: 'blink 1.2s step-start infinite' }}
                />
              )}
            </span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}
