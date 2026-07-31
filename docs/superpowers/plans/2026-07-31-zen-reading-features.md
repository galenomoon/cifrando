# Zen Reading Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add zen margins, auto-hide header, section checkpoints, auto-scroll FAB, and preview mode to all `/app` cifra pages.

**Architecture:** Window-scroll model replaces inner-div scroll on cifra pages. A `useScrollDirection` hook drives fixed auto-hide headers with sentinel divs for space reservation. Content areas are constrained via `max-w-4xl mx-auto`. Two new components (`SectionCheckpoints`, `AutoScrollFab`) are wired into `CifraViewClient`. The editor gets an in-place preview toggle that renders `CifraViewClient` inline with the current unsaved state.

**Tech Stack:** Next.js 16 App Router, React hooks, Tailwind CSS v4, TypeScript, ResizeObserver, IntersectionObserver, requestAnimationFrame

## Global Constraints

- No comments in code
- Variable names: descriptive, no abbreviations, camelCase in frontend
- Files: kebab-case
- One component per file — no exceptions
- No `else` — use early returns
- `max-w-4xl` (896px) for all content max-width constraints
- `'use client'` required on all files using hooks or browser APIs

---

## File Map

| File | Operation | Responsibility |
|---|---|---|
| `hooks/use-scroll-direction.ts` | Create | Returns `'up' \| 'down'` based on window scroll |
| `app/app/_components/app-client.tsx` | Modify | Add `max-w-4xl` wrapper inside `<main>` |
| `app/app/_components/cifra-page-client.tsx` | Modify | Fixed auto-hide header, zen margins, preview mode toggle |
| `app/app/[id]/_components/cifra-view-client.tsx` | Modify | Fixed auto-hide header, zen margins, section IDs on `<pre>` spans, wire checkpoints + FAB, `isPreview` prop |
| `app/app/[id]/_components/section-checkpoints.tsx` | Create | Parses content for `section` lines, renders chips, highlights active via IntersectionObserver |
| `app/app/[id]/_components/auto-scroll-fab.tsx` | Create | Fixed FAB with speed control, play/pause, close |

---

### Task 1: useScrollDirection hook

**Files:**
- Create: `hooks/use-scroll-direction.ts`

**Interfaces:**
- Produces: `useScrollDirection(): 'up' | 'down'`

- [ ] **Step 1: Create the hook**

```ts
'use client'

import { useEffect, useState } from 'react'

export function useScrollDirection(): 'up' | 'down' {
  const [direction, setDirection] = useState<'up' | 'down'>('up')

  useEffect(() => {
    let lastY = window.scrollY

    function handleScroll() {
      const currentY = window.scrollY
      if (currentY === 0) {
        setDirection('up')
        lastY = 0
        return
      }
      if (Math.abs(currentY - lastY) < 10) return
      setDirection(currentY > lastY ? 'down' : 'up')
      lastY = currentY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return direction
}
```

- [ ] **Step 2: Commit**

```bash
git add hooks/use-scroll-direction.ts
git commit -m "feat: add useScrollDirection hook"
```

---

### Task 2: Zen margins

**Files:**
- Modify: `app/app/_components/app-client.tsx`
- Modify: `app/app/_components/cifra-page-client.tsx`
- Modify: `app/app/[id]/_components/cifra-view-client.tsx`

**Why window scroll matters:** Tasks 3+ require `window.scroll` events. This task removes `overflow-y-auto` from inner content divs on cifra pages so the window scrolls naturally. `AppClient` (dashboard) keeps its `overflow-auto` on `<main>` — it's a short list, window scroll is not needed there.

- [ ] **Step 1: AppClient — wrap content in max-w**

In `app/app/_components/app-client.tsx`, change line 78:

```jsx
<main className="flex-1 overflow-auto">
  <div className="max-w-4xl mx-auto w-full">
    {activeTab === 'cifras' ? <CifrasTab cifras={cifras} /> : <ExploreTab />}
  </div>
</main>
```

- [ ] **Step 2: CifraPageClient — zen margins + window scroll**

In `app/app/_components/cifra-page-client.tsx`, replace the two divs after `</header>` (the title/inputs block and the editor block) with a single `max-w-4xl` wrapper. The old structure was:

```jsx
<div className="border-b border-[#2a2e3d] px-5 py-3 space-y-2 shrink-0">
  ...inputs...
</div>

<div
  className="flex-1 overflow-y-auto"
  style={{ paddingBottom: toolbarVisible ? '160px' : '24px' }}
>
  <CifraEditor ... />
</div>
```

Replace with (note: `overflow-y-auto` removed, both blocks inside `max-w-4xl`):

```jsx
<div className="max-w-4xl mx-auto w-full">
  <div className="border-b border-[#2a2e3d] px-5 py-3 space-y-2 shrink-0">
    <input
      value={title}
      onChange={e => setTitle(e.target.value)}
      placeholder="Título da música"
      className="w-full bg-transparent text-[#c8cdd6] text-sm placeholder-[#545870] focus:outline-none"
    />
    <div className="flex items-center gap-4">
      <input
        value={artist}
        onChange={e => setArtist(e.target.value)}
        placeholder="Artista"
        className="flex-1 bg-transparent text-[#545870] text-xs placeholder-[#3a3f52] focus:outline-none"
      />
      <div className="flex items-center gap-3 shrink-0">
        <input
          value={key}
          onChange={e => setKey(e.target.value)}
          placeholder="Tom"
          className="w-10 bg-transparent text-[#e8b84a] text-xs text-center placeholder-[#3a3f52] focus:outline-none border-b border-[#2a2e3d] pb-0.5 focus:border-[#e8b84a] transition-colors"
        />
        <div className="flex items-center gap-1">
          <span className="text-[#3a3f52] text-[10px]">capo</span>
          <button
            onClick={() => setCapo(c => Math.max(0, c - 1))}
            className="text-[#545870] text-xs w-5 text-center hover:text-[#c8cdd6] transition-colors"
          >
            −
          </button>
          <span className="text-[#c8cdd6] text-xs w-4 text-center">{capo}</span>
          <button
            onClick={() => setCapo(c => Math.min(12, c + 1))}
            className="text-[#545870] text-xs w-5 text-center hover:text-[#c8cdd6] transition-colors"
          >
            +
          </button>
        </div>
      </div>
    </div>
  </div>

  <div style={{ paddingBottom: toolbarVisible ? '160px' : '24px' }}>
    <CifraEditor
      value={content}
      fontSize={fontSize}
      onChange={setContent}
      onViewReady={view => { editorViewRef.current = view }}
    />
  </div>
</div>
```

- [ ] **Step 3: CifraViewClient — zen margins + window scroll**

In `app/app/[id]/_components/cifra-view-client.tsx`:

Change the title/artist div (line 133) — add `max-w-4xl mx-auto w-full`:
```jsx
<div className="max-w-4xl mx-auto w-full px-5 py-4 shrink-0" style={{ borderBottom: `1px solid ${t.border}` }}>
```

Change the content div (line 142) — remove `overflow-y-auto`, add `max-w-4xl mx-auto w-full`:
```jsx
<div className="max-w-4xl mx-auto w-full flex-1">
```

- [ ] **Step 4: Verify visually**

Start dev server (`npm run dev`). On a viewport wider than 896px:
- `/app` — cifra list should be centered with side margins
- `/app/new` — title inputs and editor area should be centered
- `/app/<any-id>` — title block and cifra content should be centered

On mobile/narrow, no visual change.

- [ ] **Step 5: Commit**

```bash
git add app/app/_components/app-client.tsx app/app/_components/cifra-page-client.tsx app/app/[id]/_components/cifra-view-client.tsx
git commit -m "feat: add zen margins to all /app pages"
```

---

### Task 3: Auto-hide header

The header switches to `position: fixed` (always at top of viewport). A sentinel `<div>` with the same measured height sits in the document flow so content doesn't jump under the header. When scrolling down, the header translates off-screen; scrolling up brings it back.

**Files:**
- Modify: `app/app/_components/cifra-page-client.tsx`
- Modify: `app/app/[id]/_components/cifra-view-client.tsx`

**Interfaces:**
- Consumes: `useScrollDirection(): 'up' | 'down'` from `@/hooks/use-scroll-direction`

- [ ] **Step 1: Add auto-hide to CifraPageClient**

Add imports at top of `app/app/_components/cifra-page-client.tsx`:
```ts
import { useRef, useEffect } from 'react'  // add useRef, useEffect to existing import
import { useScrollDirection } from '@/hooks/use-scroll-direction'
```

Add inside the component, after existing state declarations:
```ts
const scrollDirection = useScrollDirection()
const headerRef = useRef<HTMLDivElement>(null)
const [headerHeight, setHeaderHeight] = useState(50)

useEffect(() => {
  const header = headerRef.current
  if (!header) return
  const observer = new ResizeObserver(([entry]) => {
    setHeaderHeight(entry.contentRect.height)
  })
  observer.observe(header)
  return () => observer.disconnect()
}, [])
```

Change the outer wrapper and header (currently `<div className="min-h-screen bg-[#0f1117] flex flex-col">` + `<header ...>`):

```jsx
<div className="min-h-screen bg-[#0f1117]">
  {/* Sentinel reserves space for fixed header */}
  <div style={{ height: `${headerHeight}px` }} />

  <header
    ref={headerRef}
    className="fixed top-0 left-0 right-0 z-10 border-b border-[#2a2e3d] px-5 py-3.5 flex items-center justify-between bg-[#0f1117] transition-transform duration-200"
    style={{ transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)' }}
  >
    {/* existing header content unchanged */}
  </header>
  ...
```

Also remove `flex flex-col` from the outer div since it's no longer a flex container managing height — the content flows naturally.

- [ ] **Step 2: Add auto-hide to CifraViewClient**

Add to imports in `app/app/[id]/_components/cifra-view-client.tsx`:
```ts
import { useRef, useEffect } from 'react'  // add to existing react import
import { useScrollDirection } from '@/hooks/use-scroll-direction'
```

Add inside the component:
```ts
const scrollDirection = useScrollDirection()
const headerRef = useRef<HTMLDivElement>(null)
const [headerHeight, setHeaderHeight] = useState(50)

useEffect(() => {
  const header = headerRef.current
  if (!header) return
  const observer = new ResizeObserver(([entry]) => {
    setHeaderHeight(entry.contentRect.height)
  })
  observer.observe(header)
  return () => observer.disconnect()
}, [])
```

Change the outer wrapper and header:
```jsx
<div className="min-h-screen" style={{ backgroundColor: t.bg }}>
  {/* Sentinel */}
  <div style={{ height: `${headerHeight}px` }} />

  <header
    ref={headerRef}
    className="fixed top-0 left-0 right-0 z-10 px-4 py-3 flex flex-col gap-2 shrink-0 transition-transform duration-200"
    style={{
      borderBottom: `1px solid ${t.border}`,
      backgroundColor: t.bg,
      transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)',
    }}
  >
    {/* existing header content — the flex row with controls */}
    <div className="flex items-center justify-between gap-2">
      {/* ← Voltar, controls, edit button — all unchanged */}
    </div>
    {/* SectionCheckpoints will be added here in Task 4 */}
  </header>

  {/* title/artist div and content div from Task 2 remain here */}
```

Note: the header now has `flex flex-col gap-2` to accommodate the checkpoints row added in Task 4.

- [ ] **Step 3: Verify**

Scroll down on `/app/new` and `/app/<id>`. Header should slide up after 10px. Scroll back up — header returns. At scroll position 0, header is always visible.

- [ ] **Step 4: Commit**

```bash
git add app/app/_components/cifra-page-client.tsx app/app/[id]/_components/cifra-view-client.tsx
git commit -m "feat: add auto-hide header to cifra pages"
```

---

### Task 4: Section checkpoints

**Files:**
- Create: `app/app/[id]/_components/section-checkpoints.tsx`
- Modify: `app/app/[id]/_components/cifra-view-client.tsx`

**Interfaces:**
- Produces: `<SectionCheckpoints content textSubColor chordColor borderColor />`
- Consumes: `classifyLine(line: string): LineType` from `@/lib/cifra`
- Section element IDs in DOM: `section-${lineIndex}` (e.g., `section-3`, `section-12`)

- [ ] **Step 1: Create SectionCheckpoints**

```tsx
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { classifyLine } from '@/lib/cifra'

type Section = {
  lineIndex: number
  label: string
  sectionId: string
}

type Props = {
  content: string
  textSubColor: string
  chordColor: string
  borderColor: string
}

export function SectionCheckpoints({ content, textSubColor, chordColor, borderColor }: Props) {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)

  const sections = useMemo<Section[]>(() =>
    content.split('\n').reduce<Section[]>((accumulator, line, lineIndex) => {
      if (classifyLine(line) !== 'section') return accumulator
      const label = line.trim().slice(1, -1)
      const sectionId = `section-${lineIndex}`
      return [...accumulator, { lineIndex, label, sectionId }]
    }, []),
    [content]
  )

  useEffect(() => {
    if (sections.length === 0) return

    const sectionElements = sections
      .map(section => document.getElementById(section.sectionId))
      .filter((element): element is HTMLElement => element !== null)

    const observer = new IntersectionObserver(
      entries => {
        const visibleEntry = entries.find(entry => entry.isIntersecting)
        if (visibleEntry) setActiveSectionId(visibleEntry.target.id)
      },
      { threshold: 0, rootMargin: '0px 0px -60% 0px' }
    )

    sectionElements.forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [sections])

  const scrollToSection = useCallback((sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  if (sections.length === 0) return null

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-0.5" style={{ borderTop: `1px solid ${borderColor}` }}>
      {sections.map(section => (
        <button
          key={section.sectionId}
          onClick={() => scrollToSection(section.sectionId)}
          className="shrink-0 text-[10px] px-2 py-0.5 rounded-sm transition-colors border"
          style={{
            color: activeSectionId === section.sectionId ? chordColor : textSubColor,
            borderColor: activeSectionId === section.sectionId ? chordColor : borderColor,
          }}
        >
          {section.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Add section IDs to `<pre>` spans in CifraViewClient**

In `app/app/[id]/_components/cifra-view-client.tsx`, in the general `return` at the end of `processedLines.map(...)`, add `id` for section lines:

```jsx
return (
  <span
    key={i}
    id={line.type === 'section' ? `section-${i}` : undefined}
    style={{ color, ...style }}
  >
    {line.text || '\u00A0'}
    {'\n'}
  </span>
)
```

- [ ] **Step 3: Wire SectionCheckpoints into CifraViewClient header**

Add import in `cifra-view-client.tsx`:
```ts
import { SectionCheckpoints } from './section-checkpoints'
```

Inside the `<header>`, after the existing controls row (`<div className="flex items-center justify-between gap-2">`), add:
```jsx
<SectionCheckpoints
  content={content}
  textSubColor={t.textSub}
  chordColor={t.chord}
  borderColor={t.border}
/>
```

The header already has `flex flex-col gap-2` from Task 3, so checkpoints appear as a second row only when sections exist.

- [ ] **Step 4: Verify**

Create or open a cifra that contains lines like `[Intro]`, `[Verso]`, `[Refrão]`. Section chips should appear in the header below the controls. Clicking a chip should smooth-scroll to that section. The active chip (section in viewport) should highlight in amber.

- [ ] **Step 5: Commit**

```bash
git add app/app/[id]/_components/section-checkpoints.tsx app/app/[id]/_components/cifra-view-client.tsx
git commit -m "feat: add section checkpoints to cifra view"
```

---

### Task 5: Auto-scroll FAB

**Files:**
- Create: `app/app/[id]/_components/auto-scroll-fab.tsx`
- Modify: `app/app/[id]/_components/cifra-view-client.tsx`

**Interfaces:**
- Produces: `<AutoScrollFab onClose />` — fixed FAB at `bottom-6 left-6`
- `onClose(): void` — parent calls this to show header button again

**Speed levels:** index 0–4 → px/frame `[0.3, 0.6, 1.0, 1.5, 2.2]` → labels `['0.5×', '1×', '1.5×', '2×', '2.5×']`

- [ ] **Step 1: Create AutoScrollFab**

```tsx
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const SPEED_VALUES = [0.3, 0.6, 1.0, 1.5, 2.2]
const SPEED_LABELS = ['0.5×', '1×', '1.5×', '2×', '2.5×']

type Props = {
  onClose: () => void
}

export function AutoScrollFab({ onClose }: Props) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolling, setIsScrolling] = useState(false)
  const [speedLevel, setSpeedLevel] = useState(1)
  const animationFrameRef = useRef<number | null>(null)

  const stopScroll = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    setIsScrolling(false)
  }, [])

  const startScroll = useCallback((level: number) => {
    const speed = SPEED_VALUES[level]
    function step() {
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight
      if (window.scrollY >= maxScrollY) {
        setIsScrolling(false)
        animationFrameRef.current = null
        return
      }
      window.scrollBy(0, speed)
      animationFrameRef.current = requestAnimationFrame(step)
    }
    animationFrameRef.current = requestAnimationFrame(step)
    setIsScrolling(true)
  }, [])

  const toggleScroll = useCallback(() => {
    if (isScrolling) {
      stopScroll()
      return
    }
    startScroll(speedLevel)
  }, [isScrolling, speedLevel, startScroll, stopScroll])

  const changeSpeed = useCallback((delta: number) => {
    const newLevel = Math.max(0, Math.min(4, speedLevel + delta))
    setSpeedLevel(newLevel)
    if (!isScrolling) return
    stopScroll()
    startScroll(newLevel)
  }, [speedLevel, isScrolling, stopScroll, startScroll])

  const handleClose = useCallback(() => {
    stopScroll()
    onClose()
  }, [stopScroll, onClose])

  useEffect(() => () => stopScroll(), [stopScroll])

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-center gap-2">
      {isMenuOpen && (
        <>
          <button
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-[#1e2130] border border-[#2a2e3d] text-[#545870] text-xs flex items-center justify-center hover:text-[#c8cdd6] transition-colors"
          >
            ✕
          </button>
          <button
            onClick={toggleScroll}
            className="w-9 h-9 rounded-full bg-[#1e2130] border border-[#2a2e3d] text-sm flex items-center justify-center transition-colors"
            style={{ color: isScrolling ? '#e8b84a' : '#c8cdd6' }}
          >
            {isScrolling ? '⏸' : '▶'}
          </button>
          <div className="flex items-center gap-1 bg-[#1e2130] border border-[#2a2e3d] rounded-full px-2 py-1">
            <button
              onClick={() => changeSpeed(-1)}
              disabled={speedLevel === 0}
              className="text-[#545870] hover:text-[#c8cdd6] transition-colors disabled:opacity-30 text-xs w-4 text-center"
            >
              −
            </button>
            <span className="text-[10px] text-[#c8cdd6] w-7 text-center">{SPEED_LABELS[speedLevel]}</span>
            <button
              onClick={() => changeSpeed(1)}
              disabled={speedLevel === 4}
              className="text-[#545870] hover:text-[#c8cdd6] transition-colors disabled:opacity-30 text-xs w-4 text-center"
            >
              +
            </button>
          </div>
        </>
      )}
      <button
        onClick={() => setIsMenuOpen(open => !open)}
        className="w-14 h-14 rounded-full flex items-center justify-center text-lg transition-all shadow-lg border"
        style={{
          backgroundColor: isScrolling ? '#e8b84a' : '#1e2130',
          color: isScrolling ? '#0f1117' : '#c8cdd6',
          borderColor: isScrolling ? '#e8b84a' : '#2a2e3d',
        }}
      >
        {isScrolling ? '⏸' : '⏩'}
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Wire AutoScrollFab into CifraViewClient**

Add import in `cifra-view-client.tsx`:
```ts
import { AutoScrollFab } from './auto-scroll-fab'
```

Add state:
```ts
const [isAutoScrollActive, setIsAutoScrollActive] = useState(false)
```

In the header controls row (the `<div className="flex items-center justify-between gap-2">`), add the trigger button before the theme toggle — only when FAB is not active:

```jsx
{!isAutoScrollActive && (
  <button
    onClick={() => setIsAutoScrollActive(true)}
    className="text-[10px] px-2 py-1 rounded-sm border transition-colors shrink-0"
    style={{ color: t.textSub, borderColor: t.border }}
    title="Auto-scroll"
  >
    ⏩
  </button>
)}
```

After the closing `</header>`, render the FAB when active:
```jsx
{isAutoScrollActive && (
  <AutoScrollFab onClose={() => setIsAutoScrollActive(false)} />
)}
```

- [ ] **Step 3: Verify**

Open a long cifra. Click `⏩` in header — button disappears, FAB appears at bottom-left. Click FAB — menu opens (speed control, play/pause, close). Click `▶` — page scrolls at 1× speed. Adjust speed with `−`/`+`. Click `⏸` — stops. Click `✕` — FAB closes, `⏩` returns to header. Reaching page bottom stops scroll automatically.

- [ ] **Step 4: Commit**

```bash
git add app/app/[id]/_components/auto-scroll-fab.tsx app/app/[id]/_components/cifra-view-client.tsx
git commit -m "feat: add auto-scroll FAB to cifra view"
```

---

### Task 6: Preview mode in editor

**Files:**
- Modify: `app/app/[id]/_components/cifra-view-client.tsx` (add `isPreview` prop)
- Modify: `app/app/_components/cifra-page-client.tsx` (add preview toggle)

**Interfaces:**
- `CifraViewClient` gains optional prop `isPreview?: boolean`
  - When `true`: hides the "Editar" button and the author display
- `CifraPageClient` gains state `isPreviewMode: boolean`

- [ ] **Step 1: Add isPreview prop to CifraViewClient**

In `app/app/[id]/_components/cifra-view-client.tsx`, update `Props` type:

```ts
type Props = {
  id: string
  title: string
  artist: string
  keyName: string
  capo: number
  content: string
  isOwner: boolean
  authorUsername: string
  isPreview?: boolean
}
```

Update the function signature:
```ts
export function CifraViewClient({
  id, title, artist, keyName, capo, content, isOwner, authorUsername, isPreview = false,
}: Props) {
```

Guard the author display (currently `{!isOwner && <span>@{authorUsername}</span>}`):
```jsx
{!isOwner && !isPreview && authorUsername && (
  <span className="text-xs" style={{ color: t.textDim }}>@{authorUsername}</span>
)}
```

Guard the edit link (currently `{isOwner && <Link href={...}>Editar</Link>}`):
```jsx
{isOwner && !isPreview && (
  <Link
    href={`/app/${id}/edit`}
    className="text-xs px-3 py-1.5 rounded-sm border transition-colors shrink-0"
    style={{ color: t.editText, borderColor: t.editBorder }}
  >
    Editar
  </Link>
)}
```

- [ ] **Step 2: Add preview mode to CifraPageClient**

Add import at top of `app/app/_components/cifra-page-client.tsx`:
```ts
import { CifraViewClient } from '@/app/app/[id]/_components/cifra-view-client'
```

Add state (after existing state declarations):
```ts
const [isPreviewMode, setIsPreviewMode] = useState(false)
```

Add early return before the main `return` (after the state declarations block):
```tsx
if (isPreviewMode) {
  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-2 bg-[#0f1117] border-b border-[#2a2e3d]">
        <span className="text-[#e8b84a] text-xs font-semibold">Preview</span>
        <span className="text-[#545870] text-xs">— alterações não salvas</span>
        <button
          onClick={() => setIsPreviewMode(false)}
          className="ml-auto text-xs text-[#545870] hover:text-[#c8cdd6] transition-colors"
        >
          ← Editar
        </button>
      </div>
      <div style={{ paddingTop: '40px' }}>
        <CifraViewClient
          id={props.mode === 'edit' ? props.initialData.id : 'preview'}
          title={title || 'Sem título'}
          artist={artist}
          keyName={key}
          capo={capo}
          isPublic={isPublic}
          content={content}
          isOwner={false}
          authorUsername=""
          isPreview
        />
      </div>
    </>
  )
}
```

In the editor header controls row, add `Visualizar` button before the `Salvar` button:
```jsx
<button
  onClick={() => setIsPreviewMode(true)}
  className="text-[#545870] text-[10px] tracking-wide hover:text-[#c8cdd6] transition-colors"
>
  Visualizar
</button>
```

- [ ] **Step 3: Verify**

Open `/app/new`. Type some content including `[Intro]`, `[Verso]` sections. Click `Visualizar` — preview banner appears at top, content renders in view mode with section chips and auto-scroll. Click `← Editar` — editor returns with all content intact (not saved).

Repeat test on `/app/<id>/edit` with an existing cifra.

- [ ] **Step 4: Commit**

```bash
git add app/app/_components/cifra-page-client.tsx app/app/[id]/_components/cifra-view-client.tsx
git commit -m "feat: add preview mode to cifra editor"
```
