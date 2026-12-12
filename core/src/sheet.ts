import { CHORD_TOKEN_RE } from './chord-token'
import { classifyLine } from './classify-line'

export type SheetSection = {
  name: string
  blockIndex: number
}

export type SectionSnippet = {
  header: string
  snippet: string
}

function splitLines(content: string): string[] {
  return content.split(/\r?\n/)
}

export function splitSheetIntoBlocks(content: string): string[][] {
  const blocks: string[][] = []
  let currentBlock: string[] = []
  for (const line of splitLines(content)) {
    const isBlank = line.trim() === ''
    const startsNewBlock = isBlank || classifyLine(line) === 'section'
    if (startsNewBlock && currentBlock.length > 0) {
      blocks.push(currentBlock)
      currentBlock = []
    }
    if (!isBlank) currentBlock.push(line)
  }
  if (currentBlock.length > 0) blocks.push(currentBlock)
  return blocks
}

export function listSections(content: string): SheetSection[] {
  return splitSheetIntoBlocks(content).flatMap((block, blockIndex) => {
    if (classifyLine(block[0]) !== 'section') return []
    return [{ name: block[0].trim().slice(1, -1), blockIndex }]
  })
}

export function listChords(content: string): string[] {
  const chords = splitLines(content)
    .filter(line => classifyLine(line) === 'chord')
    .flatMap(line => line.trim().split(/\s+/))
    .filter(token => CHORD_TOKEN_RE.test(token))
  return [...new Set(chords)]
}

export function listSectionSnippets(content: string): SectionSnippet[] {
  const snippets = new Map<string, string[]>()
  let currentLines: string[] | null = null
  for (const line of splitLines(content)) {
    const header = line.trim()
    const isSection = classifyLine(line) === 'section'
    if (isSection) currentLines = snippets.has(header) ? null : [header]
    if (isSection && currentLines) snippets.set(header, currentLines)
    if (!isSection && currentLines) currentLines.push(line)
  }
  return [...snippets].map(([header, lines]) => ({ header, snippet: lines.join('\n').trimEnd() }))
}
