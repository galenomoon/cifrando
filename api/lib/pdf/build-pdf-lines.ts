import { classifyLine, transposeChordLine, detectUseFlats } from '@/lib/cifra'
import type { LineType } from '@/lib/cifra'

export type PDFLine = {
  text: string
  type: LineType
}

export function buildPDFLines(content: string, transposeOffset: number, keyName: string): PDFLine[] {
  const useFlats = detectUseFlats(keyName)
  return content.split('\n').map(line => {
    const type = classifyLine(line)
    const text = type === 'chord' && transposeOffset !== 0
      ? transposeChordLine(line, transposeOffset, useFlats)
      : line
    return { text, type }
  })
}
