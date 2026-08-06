# Playlist Navigation & Transpose Persistence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add persistent per-user transpose preference for any viewed cifra, and back/forward navigation between songs when coming from a Lista.

**Architecture:** A new `CifraPreference` Prisma model stores each user's preferred `transposeOffset` per cifra. The viewer page reads this value server-side and initializes state from it; the client auto-saves via debounce on change. Playlist navigation is context-passed via `?listaId=` URL query param — the viewer page fetches the lista's ordered items and resolves prev/next cifras, then renders navigation buttons in the header.

**Tech Stack:** Next.js 16 App Router, Prisma, TypeScript, Tailwind CSS v4, react-icons

## Global Constraints

- One component per file — no new multi-export files
- No comments in code
- No `else` — use early returns
- Mobile-first, minimum 44px touch targets
- `kebab-case` file names, `camelCase` variables
- All business logic in backend (API route or server component)
- Tailwind CSS v4 — no arbitrary `[]` values when a utility exists

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `prisma/schema.prisma` | Modify | Add `CifraPreference` model + relations on `User` and `Cifra` |
| `app/api/cifras/[id]/preference/route.ts` | Create | PATCH endpoint to upsert `CifraPreference` |
| `app/app/[id]/page.tsx` | Modify | Fetch `CifraPreference` + lista nav context from `searchParams.listaId` |
| `app/app/[id]/_components/cifra-view-client.tsx` | Modify | Init transpose from saved pref; debounce auto-save; render playlist nav row |
| `app/app/listas/[id]/_components/sortable-lista-item.tsx` | Modify | Accept `listaId` prop; include `?listaId=` in song link href |
| `app/app/listas/[id]/_components/lista-view-client.tsx` | Modify | Pass `listaId={lista.id}` to each `SortableListaItem` |

---

## Task 1: CifraPreference Prisma model + migration + API endpoint

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `app/api/cifras/[id]/preference/route.ts`

**Interfaces:**
- Produces: `PATCH /api/cifras/[id]/preference` — body `{ transposeOffset: number }`, response `{ transposeOffset: number }`
- Produces: Prisma `cifraPreference.upsert` with unique key `userId_cifraId`

- [ ] **Step 1: Add `CifraPreference` model to `prisma/schema.prisma`**

In `prisma/schema.prisma`, add the new model after `SavedCifra`, and add the relation fields to `User` and `Cifra`:

```prisma
// In model User — add this line inside the model:
cifraPreferences CifraPreference[]

// In model Cifra — add this line inside the model:
preferences CifraPreference[]

// New model (add after SavedCifra):
model CifraPreference {
  id              String   @id @default(cuid())
  userId          String
  cifraId         String
  transposeOffset Int      @default(0)
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  cifra           Cifra    @relation(fields: [cifraId], references: [id], onDelete: Cascade)

  @@unique([userId, cifraId])
}
```

- [ ] **Step 2: Run migration**

```bash
cd /Users/guilhermegaleno/Desktop/dev/my-projects/cifrando
npx prisma migrate dev --name add-cifra-preference
```

Expected: migration file created, Prisma client regenerated, no errors.

- [ ] **Step 3: Create `app/api/cifras/[id]/preference/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id: cifraId } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const cifra = await prisma.cifra.findUnique({
    where: { id: cifraId },
    select: { isPublic: true, userId: true },
  })

  if (!cifra) return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  if (!cifra.isPublic && cifra.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const body = await request.json()
  const { transposeOffset } = body

  if (typeof transposeOffset !== 'number' || !Number.isInteger(transposeOffset) || transposeOffset < 0 || transposeOffset > 11) {
    return NextResponse.json({ error: 'transposeOffset deve ser um inteiro entre 0 e 11' }, { status: 400 })
  }

  const preference = await prisma.cifraPreference.upsert({
    where: { userId_cifraId: { userId, cifraId } },
    update: { transposeOffset },
    create: { userId, cifraId, transposeOffset },
  })

  return NextResponse.json({ transposeOffset: preference.transposeOffset })
}
```

- [ ] **Step 4: Verify TypeScript types compile**

```bash
cd /Users/guilhermegaleno/Desktop/dev/my-projects/cifrando
npx tsc --noEmit
```

Expected: no errors referencing `CifraPreference` or the new route.

- [ ] **Step 5: Commit**

```bash
git add prisma/schema.prisma prisma/migrations app/api/cifras/[id]/preference/route.ts
git commit -m "feat: add CifraPreference model and PATCH preference endpoint"
```

---

## Task 2: Load and auto-save transpose preference in the viewer

**Files:**
- Modify: `app/app/[id]/page.tsx` (lines ~1-50) — add `CifraPreference` fetch + pass `savedTransposeOffset`
- Modify: `app/app/[id]/_components/cifra-view-client.tsx` — add `savedTransposeOffset` prop, init state, debounce auto-save

**Interfaces:**
- Consumes from Task 1: `prisma.cifraPreference.findUnique({ where: { userId_cifraId: ... } })`, `PATCH /api/cifras/[id]/preference`
- Produces: `CifraViewClient` prop `savedTransposeOffset: number`

- [ ] **Step 1: Update `app/app/[id]/page.tsx` to fetch preference**

Replace the entire file with:

```typescript
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraViewClient } from './_components/cifra-view-client'

type PageProps = { params: Promise<{ id: string }> }

export default async function CifraViewPage({ params }: PageProps) {
  const { id } = await params

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const payload = token ? verifyToken(token) : null

  const [cifra, viewer, preference] = await Promise.all([
    prisma.cifra.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        artist: true,
        key: true,
        capo: true,
        isPublic: true,
        content: true,
        userId: true,
        user: { select: { username: true, artistName: true } },
      },
    }),
    payload?.userId
      ? prisma.user.findUnique({
          where: { id: payload.userId },
          select: { viewerTheme: true },
        })
      : null,
    payload?.userId
      ? prisma.cifraPreference.findUnique({
          where: { userId_cifraId: { userId: payload.userId, cifraId: id } },
          select: { transposeOffset: true },
        })
      : null,
  ])

  if (!cifra) notFound()
  if (!cifra.isPublic && cifra.userId !== payload?.userId) notFound()

  const isLoggedIn = !!payload
  const isOwner = cifra.userId === payload?.userId
  const defaultIsDark = (viewer?.viewerTheme ?? 'dark') !== 'light'
  const savedTransposeOffset = preference?.transposeOffset ?? 0

  return (
    <CifraViewClient
      id={cifra.id}
      title={cifra.title}
      artist={cifra.artist ?? ''}
      keyName={cifra.key ?? ''}
      capo={cifra.capo}
      content={cifra.content}
      isOwner={isOwner}
      isLoggedIn={isLoggedIn}
      authorUsername={cifra.user.username}
      defaultIsDark={defaultIsDark}
      savedTransposeOffset={savedTransposeOffset}
      playlistNav={null}
    />
  )
}
```

Note: `playlistNav={null}` is a placeholder — Task 3 replaces this entire file with the final version that adds `searchParams` and lista fetching.

- [ ] **Step 2: Update `CifraViewClient` props and add auto-save**

In `app/app/[id]/_components/cifra-view-client.tsx`, make these changes:

**a) Add `PlaylistNav` type and update `Props` type** — add after the `LIGHT` constant:

```typescript
type PlaylistNav = {
  listaId: string
  listaTitle: string
  prevCifra: { id: string; title: string } | null
  nextCifra: { id: string; title: string } | null
}
```

**b) Update `Props` type** — add two fields:

```typescript
type Props = {
  id: string
  title: string
  artist: string
  keyName: string
  capo: number
  content: string
  isOwner: boolean
  isLoggedIn: boolean
  authorUsername: string
  defaultIsDark?: boolean
  savedTransposeOffset: number
  playlistNav: PlaylistNav | null
}
```

**c) Update destructuring in the component function** — add `savedTransposeOffset` and `playlistNav`:

```typescript
export function CifraViewClient({
  id, title, artist, keyName, capo, content, isOwner, isLoggedIn, authorUsername, defaultIsDark = true,
  savedTransposeOffset, playlistNav,
}: Props) {
```

**d) Initialize `transposeOffset` from saved value**:

```typescript
const [transposeOffset, setTransposeOffset] = useState(savedTransposeOffset)
```

**e) Add auto-save timer ref** — add after the existing `useRef` calls:

```typescript
const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
```

**f) Add `handleTransposeChange` callback** — add before `handleExport`:

```typescript
const handleTransposeChange = useCallback((offset: number) => {
  setTransposeOffset(offset)
  if (!isLoggedIn) return
  if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
  saveTimerRef.current = setTimeout(() => {
    fetch(`/api/cifras/${id}/preference`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transposeOffset: offset }),
    })
  }, 1000)
}, [id, isLoggedIn])
```

**g) Clear timer on unmount** — add a cleanup effect after the `headerHeight` effect:

```typescript
useEffect(() => () => {
  if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
}, [])
```

**h) Pass `handleTransposeChange` to `ViewerFabGroup`** — replace `onTransposeChange={setTransposeOffset}` with:

```typescript
onTransposeChange={handleTransposeChange}
```

- [ ] **Step 3: Verify TypeScript**

```bash
cd /Users/guilhermegaleno/Desktop/dev/my-projects/cifrando
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Manual test**

Start the dev server (`npm run dev`), open a cifra, transpose it. Wait 1 second, then reload the page. The cifra should open in the transposed key.

Open DevTools → Network → filter by `preference` — verify the PATCH call fires ~1s after transposing.

- [ ] **Step 5: Commit**

```bash
git add app/app/[id]/page.tsx app/app/[id]/_components/cifra-view-client.tsx
git commit -m "feat: persist transpose preference per user per cifra"
```

---

## Task 3: Playlist navigation back/forward

**Files:**
- Modify: `app/app/listas/[id]/_components/sortable-lista-item.tsx` — add `listaId` prop to link href
- Modify: `app/app/listas/[id]/_components/lista-view-client.tsx` — pass `listaId` to `SortableListaItem`
- Modify: `app/app/[id]/page.tsx` — fetch lista nav context, build `playlistNav`, pass to client
- Modify: `app/app/[id]/_components/cifra-view-client.tsx` — render playlist nav row in header

**Interfaces:**
- Consumes from Task 2: `PlaylistNav` type, `playlistNav` prop on `CifraViewClient`
- Produces: `/app/[cifraId]?listaId=[listaId]` navigation links in the viewer header

- [ ] **Step 1: Update `SortableListaItem` to accept `listaId` and include it in the link**

In `app/app/listas/[id]/_components/sortable-lista-item.tsx`:

**a) Add `listaId` to `Props`:**

```typescript
type Props = {
  cifra: Cifra
  reorderMode: boolean
  listaId: string
  onRemove: (cifraId: string) => void
}
```

**b) Destructure `listaId`:**

```typescript
export function SortableListaItem({ cifra, reorderMode, listaId, onRemove }: Props) {
```

**c) Update the `Link` href:**

```typescript
href={`/app/${cifra.id}?listaId=${listaId}`}
```

- [ ] **Step 2: Update `ListaViewClient` to pass `listaId` to each item**

In `app/app/listas/[id]/_components/lista-view-client.tsx`, find the `<SortableListaItem>` usage and add `listaId={lista.id}`:

```typescript
<SortableListaItem
  key={item.id}
  cifra={item.cifra}
  reorderMode={reorderMode}
  listaId={lista.id}
  onRemove={handleRemoveCifra}
/>
```

- [ ] **Step 3: Update `page.tsx` to fetch lista nav context and build `playlistNav`**

In `app/app/[id]/page.tsx`, extend the `Promise.all` to also fetch the lista, and compute `playlistNav`. Replace the file with:

```typescript
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraViewClient } from './_components/cifra-view-client'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ listaId?: string }>
}

export default async function CifraViewPage({ params, searchParams }: PageProps) {
  const [{ id }, { listaId }] = await Promise.all([params, searchParams])

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const payload = token ? verifyToken(token) : null

  const [cifra, viewer, preference, lista] = await Promise.all([
    prisma.cifra.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        artist: true,
        key: true,
        capo: true,
        isPublic: true,
        content: true,
        userId: true,
        user: { select: { username: true, artistName: true } },
      },
    }),
    payload?.userId
      ? prisma.user.findUnique({
          where: { id: payload.userId },
          select: { viewerTheme: true },
        })
      : null,
    payload?.userId
      ? prisma.cifraPreference.findUnique({
          where: { userId_cifraId: { userId: payload.userId, cifraId: id } },
          select: { transposeOffset: true },
        })
      : null,
    listaId && payload?.userId
      ? prisma.lista.findUnique({
          where: { id: listaId },
          select: {
            id: true,
            name: true,
            userId: true,
            items: {
              orderBy: { position: 'asc' },
              select: { cifra: { select: { id: true, title: true } } },
            },
          },
        })
      : null,
  ])

  if (!cifra) notFound()
  if (!cifra.isPublic && cifra.userId !== payload?.userId) notFound()

  const isLoggedIn = !!payload
  const isOwner = cifra.userId === payload?.userId
  const defaultIsDark = (viewer?.viewerTheme ?? 'dark') !== 'light'
  const savedTransposeOffset = preference?.transposeOffset ?? 0

  let playlistNav = null
  if (lista && lista.userId === payload?.userId) {
    const currentIndex = lista.items.findIndex(item => item.cifra.id === id)
    if (currentIndex !== -1) {
      playlistNav = {
        listaId: lista.id,
        listaTitle: lista.name,
        prevCifra: currentIndex > 0 ? lista.items[currentIndex - 1].cifra : null,
        nextCifra: currentIndex < lista.items.length - 1 ? lista.items[currentIndex + 1].cifra : null,
      }
    }
  }

  return (
    <CifraViewClient
      id={cifra.id}
      title={cifra.title}
      artist={cifra.artist ?? ''}
      keyName={cifra.key ?? ''}
      capo={cifra.capo}
      content={cifra.content}
      isOwner={isOwner}
      isLoggedIn={isLoggedIn}
      authorUsername={cifra.user.username}
      defaultIsDark={defaultIsDark}
      savedTransposeOffset={savedTransposeOffset}
      playlistNav={playlistNav}
    />
  )
}
```

- [ ] **Step 4: Add playlist nav row to the viewer header in `CifraViewClient`**

In `app/app/[id]/_components/cifra-view-client.tsx`:

**a) Add `FiChevronRight` to the react-icons import** — update the existing line:

```typescript
import { FiChevronLeft, FiChevronRight, FiEdit2 } from 'react-icons/fi'
```

**b) Change the `<header>` from `flex justify-between items-center` to `flex flex-col`**, and wrap the existing row content in an inner `<div>`. Replace the opening `<header>` tag and its direct children with:

```tsx
<header
  ref={headerRef}
  className="fixed left-0 right-0 z-10 flex flex-col transition-transform duration-200"
  style={{
    top: 0,
    padding: '10px 16px',
    borderBottom: `1px solid ${theme.border}`,
    backgroundColor: theme.bg,
    transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)',
  }}
>
  <div className="flex justify-between items-center">
    {isLoggedIn ? (
      <Link
        href={playlistNav ? `/app/listas/${playlistNav.listaId}` : '/app/cifras'}
        aria-label="Voltar"
        className="transition-colors active:scale-95"
        style={{ color: theme.textSub }}
      >
        <FiChevronLeft size={22} />
      </Link>
    ) : (
      <Link
        href="/"
        aria-label="Ir para login"
        className="w-11 h-11 flex items-center justify-center active:scale-95 transition-transform duration-150"
      >
        <Image src="/icon-button.svg" alt="Cifrando" width={32} height={32} priority />
      </Link>
    )}

    {!isLoggedIn && (
      <Link
        href="/"
        className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all active:scale-95 touch-manipulation"
        style={{ backgroundColor: '#2DDBFE', color: '#111111' }}
      >
        Criar conta
      </Link>
    )}

    {isOwner && (
      <Link
        href={`/app/${id}/edit`}
        className="flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full font-bold transition-all active:scale-95 touch-manipulation"
        style={{ backgroundColor: '#2DDBFE' }}
      >
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: '#111111' }}
        >
          <FiEdit2 size={14} strokeWidth={2.5} style={{ color: '#2DDBFE' }} />
        </span>
        <span className="text-sm" style={{ color: '#111111' }}>Editar</span>
      </Link>
    )}
  </div>

  {playlistNav && (
    <div className="flex items-center justify-between gap-2 mt-1.5">
      {playlistNav.prevCifra ? (
        <Link
          href={`/app/${playlistNav.prevCifra.id}?listaId=${playlistNav.listaId}`}
          className="flex items-center gap-1 min-w-0 max-w-[45%] active:scale-95 transition-transform touch-manipulation"
          style={{ color: theme.textSub }}
        >
          <FiChevronLeft size={14} className="shrink-0" />
          <span className="text-xs truncate">{playlistNav.prevCifra.title}</span>
        </Link>
      ) : (
        <div className="flex-1" />
      )}

      {playlistNav.nextCifra ? (
        <Link
          href={`/app/${playlistNav.nextCifra.id}?listaId=${playlistNav.listaId}`}
          className="flex items-center gap-1 min-w-0 max-w-[45%] active:scale-95 transition-transform touch-manipulation justify-end"
          style={{ color: theme.textSub }}
        >
          <span className="text-xs truncate text-right">{playlistNav.nextCifra.title}</span>
          <FiChevronRight size={14} className="shrink-0" />
        </Link>
      ) : (
        <div className="flex-1" />
      )}
    </div>
  )}
</header>
```

- [ ] **Step 5: Verify TypeScript**

```bash
cd /Users/guilhermegaleno/Desktop/dev/my-projects/cifrando
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Manual test**

Start the dev server. Open a Lista, click on any song. Verify:
- URL is `/app/[cifraId]?listaId=[listaId]`
- Header shows prev/next song titles below the back/edit row
- Back button (`←`) goes to the lista page (not `/app/cifras`)
- Clicking prev/next navigates to adjacent song and preserves `?listaId=` in URL
- First song in lista: no prev link shown
- Last song in lista: no next link shown
- Opening a song directly (without `?listaId=`): nav row not shown, back button goes to `/app/cifras`

- [ ] **Step 7: Commit**

```bash
git add app/app/[id]/page.tsx app/app/[id]/_components/cifra-view-client.tsx app/app/listas/[id]/_components/sortable-lista-item.tsx app/app/listas/[id]/_components/lista-view-client.tsx
git commit -m "feat: add playlist navigation back/forward when viewing from a Lista"
```
