import { Document, Page, Text, View, StyleSheet, Font, Link } from '@react-pdf/renderer'
import { buildPDFLines } from './build-pdf-lines'
import type { PDFLine } from './build-pdf-lines'
import { shiftNote, detectUseFlats } from '@/lib/cifra'

Font.register({
  family: 'Roboto Mono',
  fonts: [
    { src: '/fonts/roboto-mono-regular.ttf' },
    { src: '/fonts/roboto-mono-bold.ttf', fontWeight: 700 },
  ],
})

export type CifraPDFData = {
  title: string
  artist: string | null
  key: string | null
  capo: number
  content: string
}

const FIRST_PAGE_SINGLE = 34
const NEXT_PAGE_SINGLE = 38
const FIRST_PAGE_DOUBLE = 68
const NEXT_PAGE_DOUBLE = 76

function cifraPageCount(lineCount: number, columns: 1 | 2): number {
  const firstPage = columns === 1 ? FIRST_PAGE_SINGLE : FIRST_PAGE_DOUBLE
  const nextPage = columns === 1 ? NEXT_PAGE_SINGLE : NEXT_PAGE_DOUBLE
  if (lineCount <= firstPage) return 1
  return 1 + Math.ceil((lineCount - firstPage) / nextPage)
}

export function calculatePageMap(cifras: CifraPDFData[], columns: 1 | 2): number[] {
  const pageMap: number[] = []
  let currentPage = 3
  for (const cifra of cifras) {
    pageMap.push(currentPage)
    const lineCount = cifra.content.split('\n').length
    currentPage += cifraPageCount(lineCount, columns)
  }
  return pageMap
}

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Roboto Mono',
    fontSize: 11,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 4,
  },
  artist: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  meta: {
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 16,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 16,
  },
  line: {
    lineHeight: 1.8,
    fontSize: 11,
  },
  chord: {
    color: '#1AAFEA',
    fontWeight: 700,
  },
  section: {
    color: '#6b7280',
    fontWeight: 700,
    fontSize: 10,
  },
  tabOrComment: {
    color: '#9ca3af',
    fontSize: 9,
  },
  lyric: {
    color: '#111827',
  },
  coverContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverTitle: {
    fontSize: 28,
    fontWeight: 700,
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  coverSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  coverDivider: {
    width: 200,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tocHeaderLabel: {
    fontSize: 10,
    fontWeight: 700,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  tocLink: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 6,
    textDecoration: 'none',
  },
  tocText: {
    fontSize: 11,
    color: '#111827',
  },
  tocDots: {
    flex: 1,
    marginHorizontal: 8,
    marginBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
  },
  tocPageNum: {
    fontSize: 11,
    color: '#111827',
  },
})

function lineStyle(line: PDFLine) {
  if (line.type === 'chord') return styles.chord
  if (line.type === 'section') return styles.section
  if (line.type === 'tab' || line.type === 'comment') return styles.tabOrComment
  return styles.lyric
}

export function CoverPage({ listName, songCount }: { listName: string; songCount: number }) {
  const songLabel = songCount === 1 ? '1 música' : `${songCount} músicas`
  return (
    <Page size="A4" style={styles.page}>
      <View style={styles.coverContent}>
        <Text style={styles.coverTitle}>{listName}</Text>
        <Text style={styles.coverSubtitle}>{songLabel}</Text>
        <View style={styles.coverDivider} />
      </View>
    </Page>
  )
}

export function TocPage({ cifras, pageMap }: { cifras: CifraPDFData[]; pageMap: number[] }) {
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.tocHeaderLabel}>Sumário</Text>
      {cifras.map((cifra, tocIndex) => (
        <Link key={tocIndex} src={`#cifra-${tocIndex}`} style={styles.tocLink}>
          <Text style={styles.tocText}>
            {`${tocIndex + 1}. ${cifra.title || 'Sem título'}${cifra.artist ? `  ${cifra.artist}` : ''}`}
          </Text>
          <View style={styles.tocDots} />
          <Text style={styles.tocPageNum}>{String(pageMap[tocIndex])}</Text>
        </Link>
      ))}
    </Page>
  )
}

type PageProps = {
  cifra: CifraPDFData
  transposeOffset?: number
  columns?: 1 | 2
  index?: number
}

export function CifraPDFPages({ cifra, transposeOffset = 0, columns = 1, index }: PageProps) {
  const lines = buildPDFLines(cifra.content, transposeOffset, cifra.key ?? '')

  const displayKey = (() => {
    const key = cifra.key ?? ''
    if (!key || transposeOffset === 0) return key
    const match = key.match(/^([A-G][#b]?)(.*)$/)
    if (!match) return key
    const useFlats = detectUseFlats(key)
    return shiftNote(match[1], transposeOffset, useFlats) + match[2]
  })()

  const metaParts: string[] = []
  if (displayKey) metaParts.push(`Tom: ${displayKey}`)
  if (cifra.capo > 0) metaParts.push(`Capo: ${cifra.capo}`)

  const headerId = index !== undefined ? `cifra-${index}` : undefined

  const header = (
    <View id={headerId}>
      <Text style={styles.title}>{cifra.title || 'Sem título'}</Text>
      {cifra.artist ? <Text style={styles.artist}>{cifra.artist}</Text> : null}
      {metaParts.length > 0 ? (
        <Text style={styles.meta}>{metaParts.join('  ')}</Text>
      ) : null}
      <View style={styles.divider} />
    </View>
  )

  if (columns === 2 && lines.length > FIRST_PAGE_SINGLE) {
    const half = Math.ceil(lines.length / 2)
    const leftLines = lines.slice(0, half)
    const rightLines = lines.slice(half)

    return (
      <Page size="A4" style={styles.page}>
        {header}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            {leftLines.map((line, lineIndex) => (
              <Text key={lineIndex} style={[styles.line, lineStyle(line)]}>
                {line.text || ' '}
              </Text>
            ))}
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            {rightLines.map((line, lineIndex) => (
              <Text key={lineIndex} style={[styles.line, lineStyle(line)]}>
                {line.text || ' '}
              </Text>
            ))}
          </View>
        </View>
      </Page>
    )
  }

  return (
    <Page size="A4" style={styles.page}>
      {header}
      {lines.map((line, lineIndex) => (
        <Text key={lineIndex} style={[styles.line, lineStyle(line)]}>
          {line.text || ' '}
        </Text>
      ))}
    </Page>
  )
}

export function CifraPDFDocument({ cifra, transposeOffset = 0 }: PageProps) {
  return (
    <Document>
      <CifraPDFPages cifra={cifra} transposeOffset={transposeOffset} />
    </Document>
  )
}
