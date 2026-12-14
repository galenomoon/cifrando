import { classifyLine } from './classify-line'

const EXCERPT_SEPARATOR = ' / '
const ELLIPSIS = '…'

export function describeSongExcerpt(content: string, maximumLength = 140): string {
  const lyricLines = content
    .split(/\r?\n/)
    .filter(line => classifyLine(line) === 'lyric')
    .map(line => line.trim())
    .filter(line => line.length > 0)
  const excerpt = lyricLines.join(EXCERPT_SEPARATOR)
  if (excerpt.length <= maximumLength) return excerpt
  return `${excerpt.slice(0, maximumLength - ELLIPSIS.length).trimEnd()}${ELLIPSIS}`
}
