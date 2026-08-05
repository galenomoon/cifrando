# PDF Lista Enhancements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add cover page, table of contents with internal links and page numbers, single/double-column layout, and a simulated-progress overlay to the list PDF export.

**Architecture:** Extend `lib/pdf/cifra-document.tsx` with `calculatePageMap`, `CoverPage`, and `TocPage`; add `columns` and `index` props to `CifraPDFPages`; update `downloadListPDF` signature; create `ListaExportSheet` and `ListaExportProgress` UI components; wire everything into `lista-card.tsx`.

**Tech Stack:** @react-pdf/renderer v4, React 19, TypeScript, Tailwind CSS v4, Jest

## Global Constraints

- Colors: `#111827` dark text, `#6b7280` muted, `#e5e7eb` divider, `#1AAFEA` chords, `#2DDBFE` primary UI, `#2A2A2A` card bg, `#242424` sheet/overlay bg, `#585757` muted UI, `#d1d5db` TOC leader
- Font: Roboto Mono registered from `/fonts/roboto-mono-regular.ttf` and `/fonts/roboto-mono-bold.ttf`
- A4 dimensions: 595 × 842pt; padding 40pt all sides
- Page constants: `FIRST_PAGE_SINGLE=34`, `NEXT_PAGE_SINGLE=38`, `FIRST_PAGE_DOUBLE=68`, `NEXT_PAGE_DOUBLE=76`
- CoverPage: list name 28pt bold `#111827` centered; song count 14pt `#6b7280` centered; 200pt wide divider line below
- TocPage: "SUMÁRIO" 10pt bold `#6b7280` uppercase letterSpacing=1; rows = "N. Title  Artist" + flex-growing line leader + page number; each row wrapped in `<Link src="#cifra-N">`
- Internal link anchors: `id="cifra-N"` on the header `<View>` of each `CifraPDFPages` (N = 0-based index)
- `CifraPDFPages` new props: `columns?: 1 | 2` (default 1), `index?: number`; double-column splits lines at `Math.ceil(length/2)` into flex row with 8pt right margin on left col + 8pt left margin on right col
- `downloadListPDF` new signature: `({ cifras, listName, columns }: { cifras: CifraPDFData[], listName: string, columns: 1 | 2 }) => Promise<void>`
- Document assembly order: `CoverPage` → `TocPage` → `CifraPDFPages[]` (each with `index` and `columns`)
- Progress simulation: 0→10% "Preparando…" (300ms delay), 10→90% "Gerando cifras…" (setInterval 2%/100ms capped at 90), 90→100% "Finalizando…" (during/after `downloadListPDF`), then `onClose()`
- Bottom sheet pattern (matches `add-to-lista-sheet.tsx`): `fixed inset-0 z-[60] flex items-end` + `rgba(0,0,0,0.6)` backdrop + `w-full rounded-t-3xl pt-5 pb-8` in `#242424`
- Progress overlay: `fixed inset-0 z-[70] flex items-center justify-center` + `rgba(0,0,0,0.85)` backdrop; non-dismissible
- `lista-card.tsx` state: replace `exportingPDF: boolean` with `exportState: null | 'sheet' | { columns: 1 | 2 }` 
- Test command: `npx jest --testPathPattern=calculate-page-map`
- No comments in code; no `eslint-disable`; no `ts-ignore`

---

### Task 1: calculatePageMap pure function

**Files:**
- Modify: `lib/pdf/cifra-document.tsx` — add 4 constants + `calculatePageMap` before `CifraPDFPages`
- Create: `__tests__/lib/pdf/calculate-page-map.test.ts`

**Interfaces:**
- Consumes: `CifraPDFData` type (already exported from `lib/pdf/cifra-document.tsx`)
- Produces: `export function calculatePageMap(cifras: CifraPDFData[], columns: 1 | 2): number[]` — array of 1-based page numbers (base 3: cover=1, toc=2, first cifra starts at 3)

- [ ] **Step 1: Write the failing test**

Create `__tests__/lib/pdf/calculate-page-map.test.ts`:

```ts
import { calculatePageMap } from '@/lib/pdf/cifra-document'
import type { CifraPDFData } from '@/lib/pdf/cifra-document'

function makeCifra(lineCount: number): CifraPDFData {
  return {
    title: 'Test',
    artist: null,
    key: null,
    capo: 0,
    content: Array(lineCount).fill('Am').join('\n'),
  }
}

describe('calculatePageMap', () => {
  it('returns empty array for no cifras', () => {
    expect(calculatePageMap([], 1)).toEqual([])
  })

  it('assigns page 3 to the first cifra (cover=1, toc=2)', () => {
    expect(calculatePageMap([makeCifra(1)], 1)).toEqual([3])
  })

  it('single column: 34 lines fits in 1 page', () => {
    expect(calculatePageMap([makeCifra(34), makeCifra(1)], 1)).toEqual([3, 4])
  })

  it('single column: 35 lines spills to 2 pages', () => {
    expect(calculatePageMap([makeCifra(35), makeCifra(1)], 1)).toEqual([3, 5])
  })

  it('single column: 72 lines fits in 2 pages (34 + 38)', () => {
    expect(calculatePageMap([makeCifra(72), makeCifra(1)], 1)).toEqual([3, 5])
  })

  it('single column: 73 lines needs 3 pages (34 + 38 + 1)', () => {
    expect(calculatePageMap([makeCifra(73), makeCifra(1)], 1)).toEqual([3, 6])
  })

  it('double column: 68 lines fits in 1 page', () => {
    expect(calculatePageMap([makeCifra(68), makeCifra(1)], 2)).toEqual([3, 4])
  })

  it('double column: 69 lines spills to 2 pages', () => {
    expect(calculatePageMap([makeCifra(69), makeCifra(1)], 2)).toEqual([3, 5])
  })

  it('accumulates pages correctly across three cifras', () => {
    const result = calculatePageMap([makeCifra(34), makeCifra(35), makeCifra(1)], 1)
    expect(result).toEqual([3, 4, 6])
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx jest --testPathPattern=calculate-page-map
```

Expected: FAIL with "Cannot find module '@/lib/pdf/cifra-document'" or "calculatePageMap is not a function"

- [ ] **Step 3: Add constants and implement calculatePageMap**

In `lib/pdf/cifra-document.tsx`, add after the existing imports and Font.register, before `const styles = StyleSheet.create(...)`:

```ts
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
```

Note: `CifraPDFData` is defined later in the file. Move the type declaration above these constants to avoid forward-reference issues. The existing `CifraPDFData` type is:

```ts
export type CifraPDFData = {
  title: string
  artist: string | null
  key: string | null
  capo: number
  content: string
}
```

Move it to just after the imports, before the constants.

- [ ] **Step 4: Run test to verify it passes**

```bash
npx jest --testPathPattern=calculate-page-map
```

Expected: PASS (9 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/pdf/cifra-document.tsx __tests__/lib/pdf/calculate-page-map.test.ts
git commit -m "feat: calculatePageMap for PDF list page number pre-calculation"
```

---

### Task 2: CoverPage, TocPage, and updated CifraPDFPages

**Files:**
- Modify: `lib/pdf/cifra-document.tsx`
  - Add `Link` to `@react-pdf/renderer` import
  - Add cover/toc styles to `StyleSheet.create`
  - Add `CoverPage` export after `calculatePageMap`
  - Add `TocPage` export after `CoverPage`
  - Update `CifraPDFPages` props: add `columns?: 1 | 2` and `index?: number`
  - Add `id` to the header View in `CifraPDFPages`
  - Add double-column rendering branch in `CifraPDFPages`

**Interfaces:**
- Consumes: `calculatePageMap` (Task 1), `CifraPDFData` type
- Produces:
  - `export function CoverPage({ listName, songCount }: { listName: string; songCount: number }): JSX.Element`
  - `export function TocPage({ cifras, pageMap }: { cifras: CifraPDFData[]; pageMap: number[] }): JSX.Element`
  - `CifraPDFPages` gains optional `columns?: 1 | 2` and `index?: number` props

- [ ] **Step 1: Update imports and add styles**

Change the first line of `lib/pdf/cifra-document.tsx` from:

```tsx
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
```

to:

```tsx
import { Document, Page, Text, View, StyleSheet, Font, Link } from '@react-pdf/renderer'
```

Add to the `StyleSheet.create({...})` object (after existing `tabOrComment` and `lyric` entries):

```ts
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
```

- [ ] **Step 2: Add CoverPage component**

Add after `calculatePageMap` and before `CifraPDFPages`:

```tsx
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
```

- [ ] **Step 3: Add TocPage component**

Add after `CoverPage`:

```tsx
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
```

- [ ] **Step 4: Update CifraPDFPages signature and add id + double-column**

Replace the entire `CifraPDFPages` function (keep `CifraPDFDocument` unchanged):

```tsx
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

  if (columns === 2) {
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
```

- [ ] **Step 5: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 6: Commit**

```bash
git add lib/pdf/cifra-document.tsx
git commit -m "feat: CoverPage, TocPage, and double-column support in CifraPDFPages"
```

---

### Task 3: Update downloadListPDF

**Files:**
- Modify: `lib/pdf/export-pdf.tsx` — update `downloadListPDF` signature, import new components, compose Document

**Interfaces:**
- Consumes: `CoverPage`, `TocPage`, `calculatePageMap`, `CifraPDFPages` from `lib/pdf/cifra-document.tsx`
- Produces: `downloadListPDF({ cifras, listName, columns }: { cifras: CifraPDFData[], listName: string, columns: 1 | 2 }): Promise<void>`

- [ ] **Step 1: Update imports in export-pdf.tsx**

Change the import line from:

```tsx
import { CifraPDFDocument, CifraPDFPages } from './cifra-document'
```

to:

```tsx
import { CifraPDFDocument, CifraPDFPages, CoverPage, TocPage, calculatePageMap } from './cifra-document'
```

- [ ] **Step 2: Replace downloadListPDF**

Replace the entire `downloadListPDF` function:

```tsx
export async function downloadListPDF({
  cifras,
  listName,
  columns,
}: {
  cifras: CifraPDFData[]
  listName: string
  columns: 1 | 2
}): Promise<void> {
  const pageMap = calculatePageMap(cifras, columns)
  const blob = await pdf(
    <Document>
      <CoverPage listName={listName} songCount={cifras.length} />
      <TocPage cifras={cifras} pageMap={pageMap} />
      {cifras.map((cifra, index) => (
        <CifraPDFPages key={index} cifra={cifra} transposeOffset={0} columns={columns} index={index} />
      ))}
    </Document>
  ).toBlob()
  triggerDownload(blob, `${listName || 'lista'}.pdf`)
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add lib/pdf/export-pdf.tsx
git commit -m "feat: downloadListPDF accepts listName and columns, assembles full document"
```

---

### Task 4: ListaExportSheet component

**Files:**
- Create: `app/app/_components/lista-export-sheet.tsx`

**Interfaces:**
- Consumes: nothing from previous tasks
- Produces: `export function ListaExportSheet({ listName, onConfirm, onClose }: { listName: string; onConfirm: (columns: 1 | 2) => void; onClose: () => void })`

- [ ] **Step 1: Create the file**

Create `app/app/_components/lista-export-sheet.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { FiX } from 'react-icons/fi'

type Props = {
  listName: string
  onConfirm: (columns: 1 | 2) => void
  onClose: () => void
}

export function ListaExportSheet({ listName, onConfirm, onClose }: Props) {
  const [columns, setColumns] = useState<1 | 2>(1)

  return (
    <div className="fixed inset-0 z-[60] flex items-end" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full rounded-t-3xl pt-5 pb-8 flex flex-col"
        style={{ backgroundColor: '#242424' }}
      >
        <div className="flex items-center justify-between px-5 mb-6">
          <h2 className="text-base font-bold text-white">Exportar PDF</h2>
          <button onClick={onClose} className="p-2 rounded-full" style={{ color: '#585757' }}>
            <FiX size={20} />
          </button>
        </div>

        <div className="px-5 mb-6">
          <p className="text-xs mb-3" style={{ color: '#585757' }}>Layout das cifras</p>
          <div className="flex gap-2">
            <button
              onClick={() => setColumns(1)}
              className="flex-1 py-2.5 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
              style={{
                backgroundColor: columns === 1 ? '#2DDBFE' : '#2A2A2A',
                color: columns === 1 ? '#111' : '#585757',
              }}
            >
              1 coluna
            </button>
            <button
              onClick={() => setColumns(2)}
              className="flex-1 py-2.5 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
              style={{
                backgroundColor: columns === 2 ? '#2DDBFE' : '#2A2A2A',
                color: columns === 2 ? '#111' : '#585757',
              }}
            >
              2 colunas
            </button>
          </div>
        </div>

        <div className="px-5">
          <button
            onClick={() => onConfirm(columns)}
            className="w-full py-3.5 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#2DDBFE', color: '#111' }}
          >
            Exportar
          </button>
        </div>
      </div>
    </div>
  )
}
```

The `listName` prop is available for future use (e.g., showing "Exportar lista X"). The component does not display it for now per the spec.

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/app/_components/lista-export-sheet.tsx
git commit -m "feat: ListaExportSheet bottom sheet for column selection"
```

---

### Task 5: ListaExportProgress component

**Files:**
- Create: `app/app/_components/lista-export-progress.tsx`

**Interfaces:**
- Consumes: `downloadListPDF` from `lib/pdf/export-pdf`; `CifraPDFData` from `lib/pdf/cifra-document`
- Produces: `export function ListaExportProgress({ listaId, listName, columns, onClose }: { listaId: string; listName: string; columns: 1 | 2; onClose: () => void })`

- [ ] **Step 1: Create the file**

Create `app/app/_components/lista-export-progress.tsx`:

```tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { downloadListPDF } from '@/lib/pdf/export-pdf'
import type { CifraPDFData } from '@/lib/pdf/cifra-document'

type Props = {
  listaId: string
  listName: string
  columns: 1 | 2
  onClose: () => void
}

export function ListaExportProgress({ listaId, listName, columns, onClose }: Props) {
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('Preparando…')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    async function runExport() {
      setProgress(0)
      setStatusText('Preparando…')

      await new Promise<void>(resolve => setTimeout(resolve, 300))
      setProgress(10)
      setStatusText('Gerando cifras…')

      intervalRef.current = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            if (intervalRef.current) clearInterval(intervalRef.current)
            return 90
          }
          return prev + 2
        })
      }, 100)

      const res = await fetch(`/api/listas/${listaId}`)
      const data = await res.json()
      const cifras: CifraPDFData[] = data.lista.items.map(
        (item: { cifra: CifraPDFData }) => item.cifra,
      )

      if (intervalRef.current) clearInterval(intervalRef.current)
      setProgress(90)
      setStatusText('Finalizando…')

      await downloadListPDF({ cifras, listName, columns })
      setProgress(100)
      onClose()
    }

    runExport()

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [listaId, listName, columns, onClose])

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
    >
      <div
        className="w-full max-w-sm mx-6 px-6 py-8 rounded-3xl flex flex-col items-center gap-4"
        style={{ backgroundColor: '#242424' }}
      >
        <p className="text-base font-bold text-white text-center">{listName}</p>
        <p className="text-sm text-center" style={{ color: '#585757' }}>
          Exportando PDF
        </p>

        <div className="w-full flex flex-col gap-2">
          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: '#2A2A2A' }}
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{ width: `${progress}%`, backgroundColor: '#2DDBFE' }}
            />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs" style={{ color: '#585757' }}>
              {statusText}
            </p>
            <p className="text-xs font-bold" style={{ color: '#585757' }}>
              {progress}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/app/_components/lista-export-progress.tsx
git commit -m "feat: ListaExportProgress full-screen overlay with simulated progress bar"
```

---

### Task 6: Wire lista-card.tsx

**Files:**
- Modify: `app/app/_components/lista-card.tsx`

**Interfaces:**
- Consumes: `ListaExportSheet` (Task 4), `ListaExportProgress` (Task 5)
- Produces: updated `ListaCard` component with `exportState` machine and sheet/progress rendering

- [ ] **Step 1: Update imports and state in lista-card.tsx**

Replace the current import block at the top of the file:

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FiMoreVertical, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi'
import { ListaExportSheet } from './lista-export-sheet'
import { ListaExportProgress } from './lista-export-progress'
```

Remove the `downloadListPDF` import (no longer used here).

- [ ] **Step 2: Replace exportingPDF state with exportState**

Inside the component body, replace:

```tsx
const [exportingPDF, setExportingPDF] = useState(false)
```

with:

```tsx
type ExportState = null | 'sheet' | { columns: 1 | 2 }
const [exportState, setExportState] = useState<ExportState>(null)
```

- [ ] **Step 3: Replace handleExportPDF with handleExportPDFStart**

Remove the existing `handleExportPDF` function entirely and add:

```tsx
function handleExportPDFStart(e: React.MouseEvent) {
  e.preventDefault()
  setMenuOpen(false)
  setExportState('sheet')
}
```

- [ ] **Step 4: Update the menu button in JSX**

Find the existing export button in the menu:

```tsx
<button
  onClick={handleExportPDF}
  disabled={exportingPDF}
  className="flex items-center gap-3 w-full px-4 py-3.5 text-sm disabled:opacity-50"
  style={{ color: '#E1E1E1' }}
>
  <FiDownload size={14} />
  {exportingPDF ? 'Gerando PDF…' : 'Exportar PDF'}
</button>
```

Replace with:

```tsx
<button
  onClick={handleExportPDFStart}
  className="flex items-center gap-3 w-full px-4 py-3.5 text-sm"
  style={{ color: '#E1E1E1' }}
>
  <FiDownload size={14} />
  Exportar PDF
</button>
```

- [ ] **Step 5: Add sheet and progress overlays to the normal card return**

In the normal card return (the last `return` statement, the one with `<div className="relative">`), add the two overlays just before the closing `</div>`:

```tsx
      {exportState === 'sheet' && (
        <ListaExportSheet
          listName={lista.name}
          onConfirm={(columns) => setExportState({ columns })}
          onClose={() => setExportState(null)}
        />
      )}
      {exportState !== null && exportState !== 'sheet' && (
        <ListaExportProgress
          listaId={lista.id}
          listName={lista.name}
          columns={(exportState as { columns: 1 | 2 }).columns}
          onClose={() => setExportState(null)}
        />
      )}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 7: Run the full test suite**

```bash
npx jest
```

Expected: all existing tests pass, no regressions

- [ ] **Step 8: Commit**

```bash
git add app/app/_components/lista-card.tsx
git commit -m "feat: wire lista-card with exportState machine for PDF export flow"
```

---

## Manual Smoke Test (after all tasks complete)

1. Open the Listas tab in the app
2. Tap the 3-dot menu on any list card → "Exportar PDF" appears
3. Tap "Exportar PDF" → bottom sheet opens with "1 coluna" / "2 colunas" toggle
4. Select "2 colunas", tap "Exportar" → full-screen overlay appears, progress bar animates
5. PDF downloads: verify it has cover page (list name + song count), TOC with page numbers, and two-column layout
6. Tap a TOC entry → jumps to the correct page in the PDF viewer
7. Repeat with "1 coluna" → PDF has single-column layout, TOC still shows correct page numbers
