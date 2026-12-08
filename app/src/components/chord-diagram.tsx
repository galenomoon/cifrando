import { findGuitarShape } from '@cifrando/core'

type ChordDiagramProps = {
  chord: string
  width?: number
}

const STRING_COUNT = 6
const FRET_COUNT = 4
const GRID_LEFT = 10
const GRID_TOP = 14
const GRID_WIDTH = 44
const GRID_HEIGHT = 52
const STRING_GAP = GRID_WIDTH / (STRING_COUNT - 1)
const FRET_GAP = GRID_HEIGHT / FRET_COUNT

export function ChordDiagram({ chord, width = 64 }: ChordDiagramProps) {
  const shape = findGuitarShape(chord)
  if (!shape) return <p className="max-w-36 text-center text-[11.5px] text-text-faint">Sem diagrama para {chord}</p>
  const description = shape.isApproximate ? `Diagrama aproximado de ${chord} no violão, sem a extensão` : `Diagrama de ${chord} no violão`
  return (
    <span className="relative inline-flex flex-col items-center">
    <svg viewBox="0 0 64 74" width={width} height={(width * 74) / 64} role="img" aria-label={description}>
      <rect x={GRID_LEFT} y={GRID_TOP} width={GRID_WIDTH} height={GRID_HEIGHT} fill="none" stroke="currentColor" strokeOpacity={0.45} />
      {Array.from({ length: STRING_COUNT - 2 }, (_, index) => (
        <line key={`string-${index}`} x1={GRID_LEFT + (index + 1) * STRING_GAP} y1={GRID_TOP} x2={GRID_LEFT + (index + 1) * STRING_GAP} y2={GRID_TOP + GRID_HEIGHT} stroke="currentColor" strokeOpacity={0.45} />
      ))}
      {Array.from({ length: FRET_COUNT - 1 }, (_, index) => (
        <line key={`fret-${index}`} x1={GRID_LEFT} y1={GRID_TOP + (index + 1) * FRET_GAP} x2={GRID_LEFT + GRID_WIDTH} y2={GRID_TOP + (index + 1) * FRET_GAP} stroke="currentColor" strokeOpacity={0.45} />
      ))}
      {shape.baseFret === 1 && <rect x={GRID_LEFT} y={GRID_TOP - 2} width={GRID_WIDTH} height={3} fill="currentColor" />}
      {shape.baseFret > 1 && (
        <text x={GRID_LEFT - 3} y={GRID_TOP + FRET_GAP * 0.7} fontSize={8} textAnchor="end" fill="currentColor" fontFamily="var(--font-mono)">
          {shape.baseFret}
        </text>
      )}
      {shape.frets.map((fret, stringIndex) => {
        const x = GRID_LEFT + stringIndex * STRING_GAP
        if (fret < 0) return <text key={stringIndex} x={x} y={GRID_TOP - 5} fontSize={8} textAnchor="middle" fill="currentColor" fillOpacity={0.6} fontFamily="var(--font-mono)">×</text>
        if (fret === 0) return <circle key={stringIndex} cx={x} cy={GRID_TOP - 7} r={2.4} fill="none" stroke="currentColor" strokeOpacity={0.7} />
        return <circle key={stringIndex} cx={x} cy={GRID_TOP + (fret - shape.baseFret + 0.5) * FRET_GAP} r={3.6} fill="var(--color-accent)" />
      })}
    </svg>
    {shape.isApproximate && <span className="text-[10px] text-text-faint">aprox.</span>}
    </span>
  )
}
