# PDF Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add PDF export for individual cifras (from 3-dot card menu and viewer FAB) and bulk export (checkbox selection from dashboard), generated client-side with `@react-pdf/renderer`.

**Architecture:** A pure `buildPDFLines()` utility converts cifra content to typed line objects (reusing `classifyLine`/`transposeChordLine` from `lib/cifra.ts`). A `CifraPDFDocument` React-PDF component renders these into a styled `<Document>`. Two download helpers (`downloadCifraPDF`, `downloadListPDF`) call `pdf().toBlob()` and trigger a browser download. The dashboard Prisma query is extended to include `content` so no extra API calls are needed at export time.

**Tech Stack:** `@react-pdf/renderer` v4, Roboto Mono TTF (stored in `public/fonts/`), TypeScript, Next.js 16 App Router

## Global Constraints

- PDF generation is client-side only — no API routes
- Chord color in PDF: `#1AAFEA` (light-theme chord color, legible on white)
- Section lines: `#6b7280`, bold 10pt
- Lyric lines: `#111827`, regular
- Tab/comment lines: `#9ca3af`
- Font family: `Roboto Mono` registered from `/fonts/` (public directory)
- PDF page padding: 40pt all sides; font size: 11pt; line height: 1.8
- `CifrasTab` Cifra type and `CifrasClient` type must stay in sync — both need `content: string`
- No TypeScript `any`

---

### Task 1: Install @react-pdf/renderer and add font files

**Files:**
- Modify: `package.json` (via npm install)
- Create: `public/fonts/roboto-mono-regular.ttf`
- Create: `public/fonts/roboto-mono-bold.ttf`

**Interfaces:**
- Produces: `@react-pdf/renderer` available as import; `/fonts/roboto-mono-regular.ttf` and `/fonts/roboto-mono-bold.ttf` served by Next.js

- [ ] **Step 1: Install the library**

```bash
npm install @react-pdf/renderer
```

- [ ] **Step 2: Download Roboto Mono TTF font files**

Go to https://fonts.google.com/specimen/Roboto+Mono and click "Download family". From the zip, extract:
- `static/RobotoMono-Regular.ttf` → save as `public/fonts/roboto-mono-regular.ttf`
- `static/RobotoMono-Bold.ttf` → save as `public/fonts/roboto-mono-bold.ttf`

- [ ] **Step 3: Verify files exist**

```bash
ls public/fonts/
# Expected: roboto-mono-bold.ttf  roboto-mono-regular.ttf
```

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json public/fonts/
git commit -m "chore: instalar @react-pdf/renderer e fontes Roboto Mono"
```

---

### Task 2: Create `lib/pdf/build-pdf-lines.ts` with tests

**Files:**
- Create: `lib/pdf/build-pdf-lines.ts`
- Create: `lib/pdf/build-pdf-lines.test.ts`

**Interfaces:**
- Consumes: `classifyLine`, `transposeChordLine`, `detectUseFlats` from `@/lib/cifra`
- Produces:
  ```ts
  type PDFLine = { text: string; type: LineType }
  function buildPDFLines(content: string, transposeOffset: number, keyName: string): PDFLine[]
  ```

- [ ] **Step 1: Write the failing tests**

```ts
// lib/pdf/build-pdf-lines.test.ts
import { buildPDFLines } from './build-pdf-lines'

describe('buildPDFLines', () => {
  it('classifies chord lines', () => {
    const lines = buildPDFLines('Am  G\nLetra', 0, 'Am')
    expect(lines[0].type).toBe('chord')
    expect(lines[1].type).toBe('lyric')
  })

  it('transposes chord lines when offset > 0', () => {
    const lines = buildPDFLines('Am  G', 2, 'Am')
    expect(lines[0].type).toBe('chord')
    expect(lines[0].text).toBe('Bm  A')
  })

  it('does not transpose lyric lines', () => {
    const lines = buildPDFLines('Letra qualquer', 2, 'Am')
    expect(lines[0].text).toBe('Letra qualquer')
  })

  it('does not transpose chord-annotation lines', () => {
    const lines = buildPDFLines('(Am)', 2, 'Am')
    expect(lines[0].type).toBe('chord-annotation')
    expect(lines[0].text).toBe('(Am)')
  })

  it('preserves empty lines', () => {
    const lines = buildPDFLines('Am\n\nLetra', 0, 'Am')
    expect(lines[1].text).toBe('')
    expect(lines[1].type).toBe('lyric')
  })

  it('classifies section lines', () => {
    const lines = buildPDFLines('[Verso 1]', 0, '')
    expect(lines[0].type).toBe('section')
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npx jest lib/pdf/build-pdf-lines.test.ts
# Expected: FAIL — "Cannot find module './build-pdf-lines'"
```

- [ ] **Step 3: Implement `build-pdf-lines.ts`**

```ts
// lib/pdf/build-pdf-lines.ts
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
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npx jest lib/pdf/build-pdf-lines.test.ts
# Expected: PASS (6 tests)
```

- [ ] **Step 5: Commit**

```bash
git add lib/pdf/
git commit -m "feat: buildPDFLines — transforma conteúdo de cifra em linhas tipadas para PDF"
```

---

### Task 3: Create `lib/pdf/cifra-document.tsx`

**Files:**
- Create: `lib/pdf/cifra-document.tsx`

**Interfaces:**
- Consumes: `buildPDFLines`, `PDFLine` from `./build-pdf-lines`
- Produces:
  ```ts
  type CifraPDFData = {
    title: string
    artist: string | null
    key: string | null
    capo: number
    content: string
  }
  function CifraPDFDocument(props: { cifra: CifraPDFData; transposeOffset?: number }): JSX.Element
  ```

- [ ] **Step 1: Create the component**

> **Importante:** `CifraPDFPages` renderiza apenas `<Page>` (sem `<Document>`). `CifraPDFDocument` envolve com `<Document>` para export individual. `downloadListPDF` (Task 4) usa `CifraPDFPages` dentro de um único `<Document>` para juntar todas as cifras — documentos aninhados não funcionam no react-pdf.

```tsx
// lib/pdf/cifra-document.tsx
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
import { buildPDFLines } from './build-pdf-lines'
import type { PDFLine } from './build-pdf-lines'

Font.register({
  family: 'Roboto Mono',
  fonts: [
    { src: '/fonts/roboto-mono-regular.ttf' },
    { src: '/fonts/roboto-mono-bold.ttf', fontWeight: 700 },
  ],
})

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
})

function lineStyle(line: PDFLine) {
  if (line.type === 'chord') return styles.chord
  if (line.type === 'section') return styles.section
  if (line.type === 'tab' || line.type === 'comment') return styles.tabOrComment
  return styles.lyric
}

export type CifraPDFData = {
  title: string
  artist: string | null
  key: string | null
  capo: number
  content: string
}

type PageProps = {
  cifra: CifraPDFData
  transposeOffset?: number
}

export function CifraPDFPages({ cifra, transposeOffset = 0 }: PageProps) {
  const lines = buildPDFLines(cifra.content, transposeOffset, cifra.key ?? '')
  const displayKey = cifra.key ?? ''

  const metaParts: string[] = []
  if (displayKey) metaParts.push(`Tom: ${displayKey}`)
  if (cifra.capo > 0) metaParts.push(`Capo: ${cifra.capo}`)

  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.title}>{cifra.title || 'Sem título'}</Text>
      {cifra.artist ? <Text style={styles.artist}>{cifra.artist}</Text> : null}
      {metaParts.length > 0 ? (
        <Text style={styles.meta}>{metaParts.join('  ')}</Text>
      ) : null}
      <View style={styles.divider} />
      {lines.map((line, index) => (
        <Text key={index} style={[styles.line, lineStyle(line)]}>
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
```

- [ ] **Step 2: Verify TypeScript compiles without errors**

```bash
npx tsc --noEmit
# Expected: no errors related to lib/pdf/cifra-document.tsx
```

- [ ] **Step 3: Commit**

```bash
git add lib/pdf/cifra-document.tsx
git commit -m "feat: CifraPDFDocument — componente react-pdf para renderizar cifra"
```

---

### Task 4: Create `lib/pdf/export-pdf.tsx`

**Files:**
- Create: `lib/pdf/export-pdf.tsx`

**Interfaces:**
- Consumes: `CifraPDFDocument`, `CifraPDFData` from `./cifra-document`; `pdf` from `@react-pdf/renderer`
- Produces:
  ```ts
  async function downloadCifraPDF(cifra: CifraPDFData, transposeOffset?: number): Promise<void>
  async function downloadListPDF(cifras: CifraPDFData[]): Promise<void>
  ```

- [ ] **Step 1: Create the file**

```tsx
// lib/pdf/export-pdf.tsx
import { pdf, Document } from '@react-pdf/renderer'
import { CifraPDFDocument, CifraPDFPages } from './cifra-document'
import type { CifraPDFData } from './cifra-document'

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function downloadCifraPDF(cifra: CifraPDFData, transposeOffset = 0): Promise<void> {
  const blob = await pdf(
    <CifraPDFDocument cifra={cifra} transposeOffset={transposeOffset} />
  ).toBlob()
  triggerDownload(blob, `${cifra.title || 'cifra'}.pdf`)
}

export async function downloadListPDF(cifras: CifraPDFData[]): Promise<void> {
  const blob = await pdf(
    <Document>
      {cifras.map((cifra, i) => (
        <CifraPDFPages key={i} cifra={cifra} transposeOffset={0} />
      ))}
    </Document>
  ).toBlob()
  triggerDownload(blob, 'cifras.pdf')
}
```

> **Note:** `downloadListPDF` uses `CifraPDFPages` (sem `<Document>` wrapper) dentro de um único `<Document>`. Cada `CifraPDFPages` renderiza um `<Page>`, então cada cifra começa em nova página. Não use `CifraPDFDocument` aqui — documentos aninhados causam erro no react-pdf.

- [ ] **Step 2: Verify TypeScript compiles without errors**

```bash
npx tsc --noEmit
# Expected: no errors
```

- [ ] **Step 3: Commit**

```bash
git add lib/pdf/export-pdf.tsx
git commit -m "feat: downloadCifraPDF e downloadListPDF — utilitários de export para PDF"
```

---

### Task 5: Add `content` to dashboard Cifra data

**Files:**
- Modify: `app/app/(tabs)/cifras/page.tsx:22-27`
- Modify: `app/app/_components/cifras-client.tsx:6-15`
- Modify: `app/app/_components/cifras-tab.tsx:22-32`

**Interfaces:**
- Produces: `Cifra` type in both client components gains `content: string`

- [ ] **Step 1: Add `content` to the Prisma select in `app/app/(tabs)/cifras/page.tsx`**

Find the `select` block (lines 24–28) and add `content: true`:

```ts
select: {
  id: true, title: true, artist: true, key: true,
  capo: true, isPublic: true, slug: true, updatedAt: true,
  content: true,
},
```

- [ ] **Step 2: Update the `Cifra` type in `app/app/_components/cifras-client.tsx`**

Add `content: string` to the type:

```ts
type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  isPublic: boolean
  slug: string | null
  updatedAt: string
  content: string
}
```

- [ ] **Step 3: Update the `Cifra` type in `app/app/_components/cifras-tab.tsx`**

Same addition — add `content: string` to the local `Cifra` type definition (lines 22–32).

- [ ] **Step 4: Verify TypeScript compiles without errors**

```bash
npx tsc --noEmit
# Expected: no errors
```

- [ ] **Step 5: Commit**

```bash
git add app/app/(tabs)/cifras/page.tsx app/app/_components/cifras-client.tsx app/app/_components/cifras-tab.tsx
git commit -m "feat: incluir content no carregamento inicial das cifras do dashboard"
```

---

### Task 6: Add "Exportar PDF" to CifrasTab 3-dot menu

**Files:**
- Modify: `app/app/_components/cifras-tab.tsx`

**Interfaces:**
- Consumes: `downloadCifraPDF` from `@/lib/pdf/export-pdf`; `CifraPDFData` from `@/lib/pdf/cifra-document`
- Produces: 3-dot menu gains "Exportar PDF" button; shows loading icon while generating

- [ ] **Step 1: Add import and state to `cifras-tab.tsx`**

Add at the top of the file:
```ts
import { FiDownload } from 'react-icons/fi'
import { downloadCifraPDF } from '@/lib/pdf/export-pdf'
```

Add inside `CifrasTab` component body (alongside the other `useState` calls):
```ts
const [exportingId, setExportingId] = useState<string | null>(null)
```

- [ ] **Step 2: Add the export handler function**

Add after `handleAddToLista`:
```ts
async function handleExportPDF(e: React.MouseEvent, cifra: Cifra) {
  e.preventDefault()
  e.stopPropagation()
  setMenuOpenId(null)
  setExportingId(cifra.id)
  try {
    await downloadCifraPDF({
      title: cifra.title,
      artist: cifra.artist,
      key: cifra.key,
      capo: cifra.capo,
      content: cifra.content,
    })
  } finally {
    setExportingId(null)
  }
}
```

- [ ] **Step 3: Add menu item inside the 3-dot dropdown**

Inside the `{isMenuOpen && ...}` block, add a button after "Adicionar a lista":
```tsx
<button
  onClick={(e) => handleExportPDF(e, cifra)}
  disabled={exportingId === cifra.id}
  className="flex items-center gap-3 w-full px-4 py-3.5 text-sm transition-colors disabled:opacity-50"
  style={{ color: '#E1E1E1' }}
>
  <FiDownload size={14} />
  {exportingId === cifra.id ? 'Gerando PDF…' : 'Exportar PDF'}
</button>
```

- [ ] **Step 4: Verify TypeScript compiles without errors**

```bash
npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
git add app/app/_components/cifras-tab.tsx
git commit -m "feat: exportar cifra individual como PDF via menu de 3 pontinhos"
```

---

### Task 7: Add export FAB to ViewerFabGroup and wire in CifraViewClient

**Files:**
- Modify: `app/app/[id]/_components/viewer-fab-group.tsx`
- Modify: `app/app/[id]/_components/cifra-view-client.tsx`

**Interfaces:**
- Consumes: `FabButton` from `@/app/app/_components/fab-helpers`; `downloadCifraPDF` from `@/lib/pdf/export-pdf`
- `ViewerFabGroup` gains prop: `onExport: () => Promise<void>`
- `CifraViewClient` builds export data and passes `onExport` to `ViewerFabGroup`

- [ ] **Step 1: Add `onExport` prop to `ViewerFabGroup`**

In `viewer-fab-group.tsx`, update the `Props` type:
```ts
type Props = {
  fontSize: number
  isDark: boolean
  transposeOffset: number
  displayKey: string
  originalKey: string
  content: string
  headerHeight: number
  onFontSizeChange: (size: number) => void
  onToggleDark: () => void
  onTransposeChange: (offset: number) => void
  onExport: () => Promise<void>
}
```

Add `onExport` to the destructured props:
```ts
export function ViewerFabGroup({
  fontSize, isDark, transposeOffset, displayKey, originalKey,
  content, headerHeight, onFontSizeChange, onToggleDark, onTransposeChange, onExport,
}: Props) {
```

- [ ] **Step 2: Add import and loading state in `viewer-fab-group.tsx`**

Add import:
```ts
import { FiDownload } from 'react-icons/fi'
```

Add inside the component body (alongside `const [activeSheet, ...]`):
```ts
const [isExporting, setIsExporting] = useState(false)
```

Add handler:
```ts
const handleExport = useCallback(async () => {
  setIsExporting(true)
  try {
    await onExport()
  } finally {
    setIsExporting(false)
  }
}, [onExport])
```

- [ ] **Step 3: Add FAB button to the FAB group in `viewer-fab-group.tsx`**

Inside the `<div className="fixed right-4 bottom-6 ...">` that contains the FAB buttons, add before `{sections.length > 0 && ...}`:

```tsx
<FabButton
  icon={<FiDownload size={17} />}
  loading={isExporting}
  onClick={handleExport}
  title="Exportar PDF"
/>
```

- [ ] **Step 4: Wire `onExport` in `CifraViewClient`**

In `cifra-view-client.tsx`, add import:
```ts
import { downloadCifraPDF } from '@/lib/pdf/export-pdf'
```

Add the export handler inside the component (after the `processedLines` useMemo):
```ts
const handleExport = useCallback(async () => {
  await downloadCifraPDF(
    { title, artist, key: keyName, capo, content },
    transposeOffset,
  )
}, [title, artist, keyName, capo, content, transposeOffset])
```

Pass to `ViewerFabGroup`:
```tsx
<ViewerFabGroup
  fontSize={fontSize}
  isDark={isDark}
  transposeOffset={transposeOffset}
  displayKey={displayKey}
  originalKey={keyName}
  content={content}
  headerHeight={headerHeight}
  onFontSizeChange={setFontSize}
  onToggleDark={toggleDark}
  onTransposeChange={setTransposeOffset}
  onExport={handleExport}
/>
```

- [ ] **Step 5: Verify TypeScript compiles without errors**

```bash
npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
git add app/app/[id]/_components/viewer-fab-group.tsx app/app/[id]/_components/cifra-view-client.tsx
git commit -m "feat: exportar cifra em PDF pelo tom atual via FAB na view"
```

---

### Task 8: Create ExportListModal and add "Exportar lista" to CifrasTab

**Files:**
- Create: `app/app/_components/export-list-modal.tsx`
- Modify: `app/app/_components/cifras-tab.tsx`
- Modify: `app/app/_components/cifras-client.tsx`

**Interfaces:**
- Consumes: `downloadListPDF` from `@/lib/pdf/export-pdf`; `CifraPDFData` from `@/lib/pdf/cifra-document`
- Produces:
  ```ts
  type ExportCifra = {
    id: string
    title: string
    artist: string | null
    key: string | null
    capo: number
    content: string
  }
  function ExportListModal(props: { cifras: ExportCifra[]; onClose: () => void }): JSX.Element
  ```

- [ ] **Step 1: Create `export-list-modal.tsx`**

```tsx
// app/app/_components/export-list-modal.tsx
'use client'

import { useState } from 'react'
import { FiDownload, FiCheckSquare, FiSquare } from 'react-icons/fi'
import { downloadListPDF } from '@/lib/pdf/export-pdf'

type ExportCifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  content: string
}

type Props = {
  cifras: ExportCifra[]
  onClose: () => void
}

export function ExportListModal({ cifras, onClose }: Props) {
  const [selected, setSelected] = useState<Set<string>>(
    new Set(cifras.map(c => c.id))
  )
  const [isExporting, setIsExporting] = useState(false)

  function toggleCifra(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function toggleAll() {
    if (selected.size === cifras.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(cifras.map(c => c.id)))
    }
  }

  async function handleExport() {
    const toExport = cifras.filter(c => selected.has(c.id))
    if (toExport.length === 0) return
    setIsExporting(true)
    try {
      await downloadListPDF(toExport)
    } finally {
      setIsExporting(false)
    }
  }

  const allSelected = selected.size === cifras.length

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end md:items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md rounded-t-3xl md:rounded-3xl"
        style={{ backgroundColor: '#13161f', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase" style={{ color: '#3a3f52' }}>
            Exportar lista
          </p>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full text-sm active:scale-90"
            style={{ backgroundColor: '#1e2130', color: '#6b7280' }}
          >
            ✕
          </button>
        </div>

        <button
          onClick={toggleAll}
          className="flex items-center gap-3 px-5 py-3 text-sm font-medium"
          style={{ color: allSelected ? '#2DDBFE' : '#545870' }}
        >
          {allSelected ? <FiCheckSquare size={16} /> : <FiSquare size={16} />}
          {allSelected ? 'Desmarcar todas' : 'Selecionar todas'}
          <span className="ml-auto text-xs" style={{ color: '#3a3f52' }}>
            {selected.size}/{cifras.length}
          </span>
        </button>

        <div className="flex-1 overflow-y-auto px-5 pb-3" style={{ borderTop: '1px solid #1e2130' }}>
          {cifras.map(cifra => {
            const isSelected = selected.has(cifra.id)
            return (
              <button
                key={cifra.id}
                onClick={() => toggleCifra(cifra.id)}
                className="flex items-center gap-3 w-full py-3.5 text-left border-b active:opacity-70 transition-opacity"
                style={{ borderColor: '#1e2130' }}
              >
                {isSelected ? (
                  <FiCheckSquare size={16} style={{ color: '#2DDBFE', flexShrink: 0 }} />
                ) : (
                  <FiSquare size={16} style={{ color: '#3a3f52', flexShrink: 0 }} />
                )}
                <span className="flex-1 min-w-0">
                  <span
                    className="block text-sm font-medium truncate"
                    style={{ color: isSelected ? '#c8cdd6' : '#545870' }}
                  >
                    {cifra.title || 'Sem título'}
                  </span>
                  {cifra.artist && (
                    <span className="block text-xs truncate" style={{ color: '#3a3f52' }}>
                      {cifra.artist}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <div className="px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <button
            onClick={handleExport}
            disabled={selected.size === 0 || isExporting}
            className="w-full rounded-2xl flex items-center justify-center gap-2 text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-40"
            style={{ height: 56, backgroundColor: '#2DDBFE', color: '#111111' }}
          >
            {isExporting ? (
              <div
                className="w-4 h-4 rounded-full border-2 animate-spin"
                style={{ borderColor: '#11111130', borderTopColor: '#111111' }}
              />
            ) : (
              <FiDownload size={16} />
            )}
            {isExporting ? 'Gerando PDF…' : `Exportar ${selected.size} cifra${selected.size !== 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Add "Exportar lista" button to `CifrasTab`**

In `cifras-tab.tsx`, add import:
```ts
import { ExportListModal } from './export-list-modal'
```

Add state inside the component:
```ts
const [showExportModal, setShowExportModal] = useState(false)
```

In the header section (the `<div className="mb-5">` containing `<h1>`), add a button alongside the title:
```tsx
<div className="mb-5 flex items-center justify-between">
  <h1 className="text-2xl font-bold text-white">Minhas Cifras</h1>
  <button
    onClick={() => setShowExportModal(true)}
    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold active:scale-95 touch-manipulation"
    style={{ backgroundColor: '#1e2130', color: '#545870', border: '1px solid #2a2e3d' }}
  >
    <FiDownload size={12} />
    Exportar
  </button>
</div>
```

Also add the modal just before the closing `</div>` of the component:
```tsx
{showExportModal && (
  <ExportListModal
    cifras={cifras}
    onClose={() => setShowExportModal(false)}
  />
)}
```

Add import at top:
```ts
import { FiDownload } from 'react-icons/fi'
```

- [ ] **Step 3: Verify TypeScript compiles without errors**

```bash
npx tsc --noEmit
# Expected: no errors
```

- [ ] **Step 4: Test manually**
  - Open the dashboard `/app/cifras`
  - Confirm "Exportar" button appears in the header
  - Click it — modal opens with all cifras checked
  - Uncheck one or two cifras
  - Click "Exportar X cifras" — PDF downloads with correct content
  - Open the 3-dot menu on a cifra card → click "Exportar PDF" → single cifra PDF downloads
  - Open a cifra view → tap the download FAB → PDF downloads in current transposed key

- [ ] **Step 5: Commit**

```bash
git add app/app/_components/export-list-modal.tsx app/app/_components/cifras-tab.tsx
git commit -m "feat: exportar lista de cifras em PDF com seleção por checkbox"
```
