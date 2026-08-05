# Tab Routing — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Converter a navegação por tabs do dashboard de estado React para rotas dedicadas no Next.js (`/app/cifras`, `/app/listas`, `/app/buscar`, `/app/configuracoes`) e corrigir back buttons em toda a app.

**Architecture:** Route group `(tabs)` com layout compartilhado (header + BottomNav Client Component). Cada tab vira um Server Component independente com seu próprio client wrapper de estado. `AppClient` é deletado — suas responsabilidades se dividem entre o layout, `CifrasClient`, e `ListasClient`.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS v4, react-icons

## Global Constraints

- `"use client"` obrigatório em todo componente que usa hooks ou eventos
- Prisma client de `@/lib/prisma`; auth via `verifyToken` de `@/lib/jwt` + `cookies()` de `next/headers` em Server Components
- Cores: fundo `#1F1F1F`, card `#2A2A2A`, acento `#2DDBFE`, muted `#585757`, nav bg `#292929`
- Sem comentários no código; nomes explicativos
- Um componente por arquivo; `kebab-case` para nomes de arquivo
- Ícones de `react-icons` (pacote `fi` preferido, `ri` e `hi` onde já usado)
- Optimistic updates em todas as mutations — sem loading screens

---

### Task 1: BottomNav + tabs layout

**Files:**
- Create: `app/app/_components/bottom-nav.tsx`
- Create: `app/app/(tabs)/layout.tsx`

**Interfaces:**
- Produces: layout aplicado a todas as rotas dentro de `app/app/(tabs)/`; `BottomNav` destacando a tab ativa via `usePathname()`

- [ ] **Step 1: Criar `app/app/_components/bottom-nav.tsx`**

```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { RiHomeFill, RiSearch2Line, RiSettingsFill } from 'react-icons/ri'
import { HiFolder } from 'react-icons/hi'

const NAV_ITEMS = [
  { href: '/app/cifras', icon: RiHomeFill },
  { href: '/app/listas', icon: HiFolder },
  { href: '/app/buscar', icon: RiSearch2Line },
  { href: '/app/configuracoes', icon: RiSettingsFill },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-6 left-0 right-0 z-50 px-5"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div
        className="flex items-center justify-between p-2 rounded-full max-w-sm mx-auto"
        style={{ backgroundColor: '#292929' }}
      >
        {NAV_ITEMS.map(({ href, icon: Icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-label={href}
              className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation"
              style={{ backgroundColor: isActive ? '#2DDBFE' : '#333333' }}
            >
              <Icon size={24} style={{ color: isActive ? '#292929' : '#585757' }} />
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
```

- [ ] **Step 2: Criar `app/app/(tabs)/layout.tsx`**

O route group `(tabs)` não adiciona segmento à URL — é só uma pasta de organização. Crie a pasta `app/app/(tabs)/` e o arquivo `layout.tsx`:

```typescript
import Link from 'next/link'
import { FiPlus, FiUser } from 'react-icons/fi'
import { BottomNav } from '../_components/bottom-nav'

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#1F1F1F' }}>
      <header className="px-5 pt-12 pb-5 flex items-center justify-between shrink-0">
        <Link
          href="/app/new"
          className="flex items-center gap-3 pl-1.5 pr-5 py-1.5 rounded-full font-bold transition-all active:scale-95 touch-manipulation"
          style={{ backgroundColor: '#2DDBFE' }}
        >
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#111111' }}
          >
            <FiPlus size={16} strokeWidth={3} style={{ color: '#2DDBFE' }} />
          </span>
          <span style={{ color: '#111111' }}>Nova Cifra</span>
        </Link>
        <button
          className="w-11 h-11 rounded-full flex items-center justify-center touch-manipulation"
          style={{ backgroundColor: '#2A2A2A' }}
          aria-label="Perfil do usuário"
        >
          <FiUser size={20} style={{ color: '#585757' }} />
        </button>
      </header>
      <main className="flex-1 overflow-auto pb-28">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
```

- [ ] **Step 3: Verificar TypeScript**

```bash
npx tsc --noEmit
```

Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add app/app/_components/bottom-nav.tsx "app/app/(tabs)/layout.tsx"
git commit -m "feat: add BottomNav and tabs route group layout"
```

---

### Task 2: CifrasClient + cifras page + ListasClient + listas page

**Files:**
- Create: `app/app/_components/cifras-client.tsx`
- Create: `app/app/(tabs)/cifras/page.tsx`
- Create: `app/app/_components/listas-client.tsx`
- Create: `app/app/(tabs)/listas/page.tsx`

**Interfaces:**
- Consumes (from Task 1): `app/app/(tabs)/layout.tsx` já existe e wraps estas páginas automaticamente
- Produces:
  - `CifrasClient` — gerencia cifras state com `deleteCifra`, `toggleCifraPublic`; renderiza `<CifrasTab>`
  - `ListasClient` — gerencia listas state com `createLista`, `renameLista`, `deleteLista`; renderiza `<ListasTab>`
  - `/app/cifras` funcional (Server Component busca dados, passa para CifrasClient)
  - `/app/listas` funcional (Server Component busca dados, passa para ListasClient)

- [ ] **Step 1: Criar `app/app/_components/cifras-client.tsx`**

```typescript
'use client'

import { useState } from 'react'
import { CifrasTab } from './cifras-tab'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  isPublic: boolean
  slug: string | null
  updatedAt: string
}

type Props = {
  username: string
  cifras: Cifra[]
}

export function CifrasClient({ username, cifras: initialCifras }: Props) {
  const [cifras, setCifras] = useState<Cifra[]>(initialCifras)

  async function deleteCifra(id: string) {
    setCifras(prev => prev.filter(c => c.id !== id))
    await fetch(`/api/cifras/${id}`, { method: 'DELETE' })
  }

  async function toggleCifraPublic(id: string) {
    const cifra = cifras.find(c => c.id === id)
    if (!cifra) return
    const newIsPublic = !cifra.isPublic
    setCifras(prev => prev.map(c => (c.id === id ? { ...c, isPublic: newIsPublic } : c)))
    await fetch(`/api/cifras/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic: newIsPublic }),
    })
  }

  return (
    <CifrasTab
      cifras={cifras}
      username={username}
      onDelete={deleteCifra}
      onTogglePublic={toggleCifraPublic}
    />
  )
}
```

- [ ] **Step 2: Criar `app/app/(tabs)/cifras/page.tsx`**

Atenção: o caminho relativo de `app/app/(tabs)/cifras/` para `app/app/_components/` é `../../_components/`.

```typescript
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifrasClient } from '../../_components/cifras-client'

export default async function CifrasPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, username: true, artistName: true },
  })
  if (!user) redirect('/')

  const cifras = await prisma.cifra.findMany({
    where: { userId: payload.userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true, title: true, artist: true, key: true,
      capo: true, isPublic: true, slug: true, updatedAt: true,
    },
  })

  const serializedCifras = cifras.map(cifra => ({
    ...cifra,
    updatedAt: cifra.updatedAt.toISOString(),
  }))

  return <CifrasClient username={user.username} cifras={serializedCifras} />
}
```

- [ ] **Step 3: Criar `app/app/_components/listas-client.tsx`**

```typescript
'use client'

import { useState } from 'react'
import { ListasTab } from './listas-tab'

type Lista = {
  id: string
  name: string
  _count: { items: number }
}

type Props = {
  listas: Lista[]
}

export function ListasClient({ listas: initialListas }: Props) {
  const [listas, setListas] = useState<Lista[]>(initialListas)

  async function createLista(name: string) {
    const tempId = `temp-${Date.now()}`
    setListas(prev => [...prev, { id: tempId, name, _count: { items: 0 } }])
    const response = await fetch('/api/listas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    const { lista } = await response.json()
    setListas(prev => prev.map(l => (l.id === tempId ? lista : l)))
  }

  async function renameLista(id: string, name: string) {
    setListas(prev => prev.map(l => (l.id === id ? { ...l, name } : l)))
    await fetch(`/api/listas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
  }

  async function deleteLista(id: string) {
    setListas(prev => prev.filter(l => l.id !== id))
    await fetch(`/api/listas/${id}`, { method: 'DELETE' })
  }

  return (
    <ListasTab
      listas={listas}
      onCreate={createLista}
      onRename={renameLista}
      onDelete={deleteLista}
    />
  )
}
```

- [ ] **Step 4: Criar `app/app/(tabs)/listas/page.tsx`**

```typescript
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { ListasClient } from '../../_components/listas-client'

export default async function ListasPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const listas = await prisma.lista.findMany({
    where: { userId: payload.userId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, _count: { select: { items: true } } },
  })

  return <ListasClient listas={listas} />
}
```

- [ ] **Step 5: Verificar TypeScript**

```bash
npx tsc --noEmit
```

Expected: pode haver erros sobre `CifrasTab` recebendo props que ela não conhece ainda (a prop `onCreateLista` ainda existe em CifrasTab — isso será removido na Task 4). Mas sem erros sobre os arquivos novos.

- [ ] **Step 6: Commit**

```bash
git add app/app/_components/cifras-client.tsx "app/app/(tabs)/cifras/page.tsx" app/app/_components/listas-client.tsx "app/app/(tabs)/listas/page.tsx"
git commit -m "feat: add CifrasClient, ListasClient and tab page routes"
```

---

### Task 3: ComingSoon pages + redirect + delete AppClient

**Files:**
- Create: `app/app/(tabs)/buscar/page.tsx`
- Create: `app/app/(tabs)/configuracoes/page.tsx`
- Modify: `app/app/page.tsx`
- Delete: `app/app/_components/app-client.tsx`

**Interfaces:**
- Consumes: Tasks 1 e 2 completas — o layout já existe, as tab pages de cifras e listas já existem
- Produces: `/app` redireciona para `/app/cifras`; `/app/buscar` e `/app/configuracoes` mostram ComingSoon; `AppClient` removido

**Importante:** Só delete `app-client.tsx` DEPOIS de substituir o conteúdo de `app/app/page.tsx`. Caso contrário o build quebra.

- [ ] **Step 1: Criar `app/app/(tabs)/buscar/page.tsx`**

```typescript
export default function BuscarPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8 text-center">
      <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: '#2DDBFE' }}>
        Em breve
      </p>
      <h2 className="text-xl font-bold text-white mb-3">Explorar</h2>
      <p className="text-sm leading-relaxed max-w-xs" style={{ color: '#585757' }}>
        Busque cifras públicas por título ou artista e descubra o que outros compositores estão criando.
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Criar `app/app/(tabs)/configuracoes/page.tsx`**

```typescript
export default function ConfiguracoesPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8 text-center">
      <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: '#2DDBFE' }}>
        Em breve
      </p>
      <h2 className="text-xl font-bold text-white mb-3">Configurações</h2>
      <p className="text-sm leading-relaxed max-w-xs" style={{ color: '#585757' }}>
        Edite seu perfil, nome artístico, senha e preferências do editor.
      </p>
    </div>
  )
}
```

- [ ] **Step 3: Substituir `app/app/page.tsx`**

Substituir o conteúdo completo por:

```typescript
import { redirect } from 'next/navigation'

export default function AppPage() {
  redirect('/app/cifras')
}
```

- [ ] **Step 4: Deletar `app/app/_components/app-client.tsx`**

```bash
rm "app/app/_components/app-client.tsx"
```

- [ ] **Step 5: Verificar TypeScript**

```bash
npx tsc --noEmit
```

Expected: sem erros. `app-client.tsx` não é mais importado por ninguém.

- [ ] **Step 6: Build**

```bash
npm run build
```

Expected: build completo. Confirme que as rotas `/app/cifras`, `/app/listas`, `/app/buscar`, `/app/configuracoes` aparecem no output.

- [ ] **Step 7: Commit**

```bash
git add "app/app/(tabs)/buscar/page.tsx" "app/app/(tabs)/configuracoes/page.tsx" app/app/page.tsx
git rm app/app/_components/app-client.tsx
git commit -m "feat: complete tab routing cutover, remove AppClient"
```

---

### Task 4: Back buttons + remover onCreateLista

**Files:**
- Modify: `app/app/listas/[id]/_components/lista-view-client.tsx`
- Modify: `app/app/[id]/_components/cifra-view-client.tsx`
- Modify: `app/app/_components/cifra-page-client.tsx`
- Modify: `app/app/_components/cifras-tab.tsx`
- Modify: `app/app/_components/add-to-lista-sheet.tsx`

**Interfaces:**
- Consumes: Tasks 1-3 completas — as rotas existem
- Produces: back buttons sempre apontam para rotas corretas; `onCreateLista` removido de CifrasTab e AddToListaSheet

- [ ] **Step 1: Corrigir back button em `lista-view-client.tsx`**

Arquivo: `app/app/listas/[id]/_components/lista-view-client.tsx`

Encontre o botão de voltar (linha ~114):
```typescript
onClick={() => router.back()}
```

Substitua por:
```typescript
onClick={() => router.push('/app/listas')}
```

- [ ] **Step 2: Corrigir back link em `cifra-view-client.tsx`**

Arquivo: `app/app/[id]/_components/cifra-view-client.tsx`

Encontre (linha ~119):
```typescript
href="/app"
```

Substitua por:
```typescript
href="/app/cifras"
```

- [ ] **Step 3: Corrigir back link em `cifra-page-client.tsx`**

Arquivo: `app/app/_components/cifra-page-client.tsx`

Encontre (linha ~228):
```typescript
href="/app"
```

Substitua por:
```typescript
href="/app/cifras"
```

- [ ] **Step 4: Remover `onCreateLista` de `cifras-tab.tsx`**

Arquivo: `app/app/_components/cifras-tab.tsx`

**4a)** No type `Props`, remover a linha:
```typescript
onCreateLista?: (name: string) => void;
```

**4b)** Na destructuring da função `CifrasTab`, remover `onCreateLista` da lista de parâmetros:
```typescript
// Antes:
export function CifrasTab({ cifras, username, onDelete, onTogglePublic, onCreateLista }: Props) {
// Depois:
export function CifrasTab({ cifras, username, onDelete, onTogglePublic }: Props) {
```

**4c)** Na renderização de `<AddToListaSheet>`, remover a prop `onCreateLista`:
```typescript
// Antes:
<AddToListaSheet
  cifraId={addToListaCifraId}
  onClose={() => setAddToListaCifraId(null)}
  onCreateLista={onCreateLista}
/>
// Depois:
<AddToListaSheet
  cifraId={addToListaCifraId}
  onClose={() => setAddToListaCifraId(null)}
/>
```

- [ ] **Step 5: Remover `onCreateLista` de `add-to-lista-sheet.tsx`**

Arquivo: `app/app/_components/add-to-lista-sheet.tsx`

**5a)** No type `Props`, remover a linha:
```typescript
onCreateLista?: (name: string) => void
```

**5b)** Na destructuring da função `AddToListaSheet`, remover `onCreateLista`:
```typescript
// Antes:
export function AddToListaSheet({ cifraId, onClose, onCreateLista }: Props) {
// Depois:
export function AddToListaSheet({ cifraId, onClose }: Props) {
```

**5c)** Na função `handleCreateAndAdd`, remover a chamada:
```typescript
onCreateLista?.(name)
```

- [ ] **Step 6: Verificar TypeScript**

```bash
npx tsc --noEmit
```

Expected: sem erros.

- [ ] **Step 7: Build final**

```bash
npm run build
```

Expected: build limpo.

- [ ] **Step 8: Commit**

```bash
git add app/app/listas/[id]/_components/lista-view-client.tsx \
        "app/app/[id]/_components/cifra-view-client.tsx" \
        app/app/_components/cifra-page-client.tsx \
        app/app/_components/cifras-tab.tsx \
        app/app/_components/add-to-lista-sheet.tsx
git commit -m "fix: update back buttons to explicit routes, remove onCreateLista"
```

---

## Verificação Manual

1. Navegar para `/app` → deve redirecionar para `/app/cifras`
2. URL muda ao clicar nas tabs do bottom nav
3. Atualizar a página em `/app/listas` → mantém na tab Listas (não volta para Cifras)
4. Abrir uma lista → `/app/listas/[id]` → botão voltar vai para `/app/listas` (não para browser history)
5. Abrir uma cifra → `/app/[id]` → botão voltar vai para `/app/cifras`
6. Abrir editor → `/app/new` ou `/app/[id]/edit` → botão voltar vai para `/app/cifras`
7. Bottom nav NÃO aparece em páginas de detalhe (`/app/listas/[id]`, `/app/[id]`, `/app/new`)
