# Cifra Club Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar mini-menu em "Nova Cifra" que permite buscar músicas no Cifra Club e abrir o editor pré-preenchido com título, artista, tom e conteúdo da cifra.

**Architecture:** Dois API routes server-side fazem proxy para o Solr do Cifra Club (busca) e scraping com cheerio (importação). O cliente armazena o resultado em `sessionStorage` e navega para `/app/new?from=cifraclub`, onde `CifraPageClient` lê e aplica os dados no mount.

**Tech Stack:** Next.js 16 App Router, TypeScript, cheerio, Jest (node environment)

## Global Constraints

- Um componente por arquivo — sem exceções
- Arquivos de escopo de rota em `app/app/_components/` prefixados pelo módulo
- Sem comentários no código
- Nomes de variáveis descritivos, sem abreviações
- Toda lógica de negócio no backend; frontend só renderiza e delega
- Imports de ícones via `react-icons`

---

### Task 1: Instalar cheerio e criar `/api/search/cifra-club`

**Files:**
- Create: `app/api/search/cifra-club/route.ts`
- Create: `__tests__/api/search/cifra-club.test.ts`

**Interfaces:**
- Produces: `GET /api/search/cifra-club?q=<string>` → `{ docs: Array<{ txt: string, art: string, dns: string, url: string, imgm: string }> }`

- [ ] **Step 1: Instalar cheerio**

```bash
npm install cheerio
```

- [ ] **Step 2: Escrever o teste**

```ts
// __tests__/api/search/cifra-club.test.ts
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/search/cifra-club/route'

const mockSolrResponse = {
  response: {
    docs: [
      { txt: 'Aquarela', art: 'Toquinho', dns: 'toquinho', url: 'aquarela', imgm: 'https://img.example.com/1.jpg', tipo: '2' },
      { txt: 'Toquinho', art: 'Toquinho', dns: 'toquinho', url: '', imgm: 'https://img.example.com/2.jpg', tipo: '1' },
      { txt: 'Coletânea', art: 'Toquinho', dns: 'toquinho', url: '', imgm: 'https://img.example.com/3.jpg', tipo: '6' },
    ],
  },
}

function makeRequest(q: string) {
  return new NextRequest(`http://localhost/api/search/cifra-club?q=${encodeURIComponent(q)}`)
}

describe('GET /api/search/cifra-club', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockSolrResponse,
    } as unknown as Response)
  })

  afterEach(() => jest.resetAllMocks())

  it('retorna 400 quando q está ausente', async () => {
    const req = new NextRequest('http://localhost/api/search/cifra-club')
    const res = await GET(req)
    expect(res.status).toBe(400)
  })

  it('filtra somente tipo 2 (músicas)', async () => {
    const res = await GET(makeRequest('aquarela'))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.docs).toHaveLength(1)
    expect(body.docs[0].txt).toBe('Aquarela')
  })

  it('retorna 500 quando o Solr falha', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('network error'))
    const res = await GET(makeRequest('aquarela'))
    expect(res.status).toBe(500)
  })
})
```

- [ ] **Step 3: Rodar o teste para confirmar falha**

```bash
npx jest __tests__/api/search/cifra-club.test.ts --no-coverage
```

Esperado: FAIL com "Cannot find module"

- [ ] **Step 4: Criar o route handler**

```ts
// app/api/search/cifra-club/route.ts
import { NextRequest, NextResponse } from 'next/server'

const SOLR_URL = 'https://solr.sscdn.co/cc/c7/'
const SOLR_HEADERS = {
  'Origin': 'https://www.cifraclub.com.br',
  'Referer': 'https://www.cifraclub.com.br/',
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5.2 Safari/605.1.15',
}

type SolrDoc = {
  txt: string
  art: string
  dns: string
  url: string
  imgm: string
  tipo: string
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')
  if (!query) return NextResponse.json({ error: 'q é obrigatório' }, { status: 400 })

  try {
    const params = new URLSearchParams({ q: query, limit: '10' })
    const response = await fetch(`${SOLR_URL}?${params}`, { headers: SOLR_HEADERS })
    const data = await response.json()

    const docs: SolrDoc[] = (data?.response?.docs ?? [])
      .filter((doc: SolrDoc) => doc.tipo === '2')
      .map(({ txt, art, dns, url, imgm }: SolrDoc) => ({ txt, art, dns, url, imgm }))

    return NextResponse.json({ docs })
  } catch {
    return NextResponse.json({ error: 'Falha ao buscar no Cifra Club' }, { status: 500 })
  }
}
```

- [ ] **Step 5: Rodar o teste para confirmar aprovação**

```bash
npx jest __tests__/api/search/cifra-club.test.ts --no-coverage
```

Esperado: PASS (3 testes)

- [ ] **Step 6: Commit**

```bash
git add app/api/search/cifra-club/route.ts __tests__/api/search/cifra-club.test.ts
git commit -m "feat: add /api/search/cifra-club proxy route"
```

---

### Task 2: Criar `/api/import/cifra-club`

**Files:**
- Create: `app/api/import/cifra-club/route.ts`
- Create: `__tests__/api/import/cifra-club.test.ts`

**Interfaces:**
- Consumes: nada de tasks anteriores
- Produces: `GET /api/import/cifra-club?url=<string>` → `{ title: string, artist: string, key: string, content: string }`

- [ ] **Step 1: Escrever o teste**

```ts
// __tests__/api/import/cifra-club.test.ts
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/import/cifra-club/route'

const VALID_URL = 'https://www.cifraclub.com.br/toquinho/aquarela/'

const MOCK_HTML = `
<html>
  <body>
    <div class="cifra">
      <h1>Aquarela</h1>
      <h2><a href="/toquinho/">Toquinho</a></h2>
      <div class="cifra_tom">Tom: <a href="#">G</a></div>
    </div>
    <div class="cifra_cnt">
      <pre>Am        G
Verde que te quero verde</pre>
    </div>
  </body>
</html>
`

function makeRequest(url?: string) {
  const params = url ? `?url=${encodeURIComponent(url)}` : ''
  return new NextRequest(`http://localhost/api/import/cifra-club${params}`)
}

describe('GET /api/import/cifra-club', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => MOCK_HTML,
    } as unknown as Response)
  })

  afterEach(() => jest.resetAllMocks())

  it('retorna 400 quando url está ausente', async () => {
    const res = await GET(makeRequest())
    expect(res.status).toBe(400)
  })

  it('retorna 400 quando url não é do cifraclub.com.br', async () => {
    const res = await GET(makeRequest('https://evil.com/page'))
    expect(res.status).toBe(400)
  })

  it('parseia e retorna título, artista, tom e conteúdo', async () => {
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.title).toBe('Aquarela')
    expect(body.artist).toBe('Toquinho')
    expect(body.key).toBe('G')
    expect(body.content).toContain('Verde que te quero verde')
  })

  it('retorna 422 quando a página não contém cifra', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      text: async () => '<html><body><h1>Não encontrado</h1></body></html>',
    } as unknown as Response)
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(422)
  })

  it('retorna 500 em falha de rede', async () => {
    ;(global.fetch as jest.Mock).mockRejectedValue(new Error('network'))
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(500)
  })
})
```

- [ ] **Step 2: Rodar o teste para confirmar falha**

```bash
npx jest __tests__/api/import/cifra-club.test.ts --no-coverage
```

Esperado: FAIL com "Cannot find module"

- [ ] **Step 3: Criar o route handler**

```ts
// app/api/import/cifra-club/route.ts
import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

const CIFRACLUB_ORIGIN = 'https://www.cifraclub.com.br/'
const FETCH_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5.2 Safari/605.1.15',
  'Accept': 'text/html',
}

function extractKey($: cheerio.CheerioAPI): string {
  const tomLink = $('.cifra_tom a').first().text().trim()
  if (tomLink) return tomLink

  const tomText = $('.cifra_tom').text()
  const match = tomText.match(/Tom:\s*([A-G][#b]?m?)/)
  return match?.[1] ?? ''
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url')

  if (!url) return NextResponse.json({ error: 'url é obrigatório' }, { status: 400 })
  if (!url.startsWith(CIFRACLUB_ORIGIN)) {
    return NextResponse.json({ error: 'URL deve ser do cifraclub.com.br' }, { status: 400 })
  }

  try {
    const response = await fetch(url, { headers: FETCH_HEADERS })
    const html = await response.text()
    const $ = cheerio.load(html)

    const content = $('.cifra_cnt pre').first().text()
    if (!content) return NextResponse.json({ error: 'Cifra não encontrada na página' }, { status: 422 })

    const title = $('h1').first().text().trim()
    const artist = $('h2 a').first().text().trim()
    const key = extractKey($)

    return NextResponse.json({ title, artist, key, content })
  } catch {
    return NextResponse.json({ error: 'Falha ao importar cifra' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Rodar o teste para confirmar aprovação**

```bash
npx jest __tests__/api/import/cifra-club.test.ts --no-coverage
```

Esperado: PASS (5 testes)

- [ ] **Step 5: Commit**

```bash
git add app/api/import/cifra-club/route.ts __tests__/api/import/cifra-club.test.ts
git commit -m "feat: add /api/import/cifra-club scraping route"
```

---

### Task 3: Criar `NovaCifraMenu`

**Files:**
- Create: `app/app/_components/nova-cifra-menu.tsx`

**Interfaces:**
- Consumes: nada
- Produces: componente `<NovaCifraMenu />` com prop `onSearchClick: () => void`

- [ ] **Step 1: Criar `nova-cifra-menu.tsx`**

```tsx
// app/app/_components/nova-cifra-menu.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { FiPlus, FiSearch } from 'react-icons/fi'

type Props = {
  onSearchClick: () => void
}

export function NovaCifraMenu({ onSearchClick }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSearchClick() {
    setIsOpen(false)
    onSearchClick()
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen(prev => !prev)}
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
      </button>

      {isOpen && (
        <div
          className="absolute left-0 top-full mt-2 w-52 rounded-2xl overflow-hidden z-50 shadow-xl"
          style={{ backgroundColor: '#1e1e1e' }}
        >
          <Link
            href="/app/new"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors active:opacity-70"
            style={{ color: '#c8cdd6' }}
          >
            <FiPlus size={15} />
            Criar do zero
          </Link>
          <button
            onClick={handleSearchClick}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors active:opacity-70"
            style={{ color: '#c8cdd6' }}
          >
            <FiSearch size={15} />
            Buscar no Cifra Club
          </button>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/app/_components/nova-cifra-menu.tsx
git commit -m "feat: add NovaCifraMenu with mini-menu dropdown"
```

---

### Task 4: Criar `CifraClubSearchModal` e atualizar `TabsHeader`

**Files:**
- Create: `app/app/_components/cifra-club-search-modal.tsx`
- Modify: `app/app/_components/tabs-header.tsx`

**Interfaces:**
- Consumes: `GET /api/search/cifra-club?q=` (Task 1), `GET /api/import/cifra-club?url=` (Task 2), `<NovaCifraMenu />` (Task 3)
- Produces: componente `<CifraClubSearchModal onClose={() => void} />`

```tsx
// app/app/_components/cifra-club-search-modal.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { toast } from 'sonner'
import { FiX } from 'react-icons/fi'

type SearchDoc = {
  txt: string
  art: string
  dns: string
  url: string
  imgm: string
}

type SearchStatus = 'idle' | 'loading' | 'success' | 'error'
type ImportingState = string | null

type Props = {
  onClose: () => void
}

export function CifraClubSearchModal({ onClose }: Props) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [docs, setDocs] = useState<SearchDoc[]>([])
  const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle')
  const [importingUrl, setImportingUrl] = useState<ImportingState>(null)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!query.trim()) {
      setDocs([])
      setSearchStatus('idle')
      return
    }

    setSearchStatus('loading')
    debounceRef.current = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort()
      abortRef.current = new AbortController()

      try {
        const response = await fetch(
          `/api/search/cifra-club?q=${encodeURIComponent(query.trim())}`,
          { signal: abortRef.current.signal }
        )
        const data = await response.json()
        setDocs(data.docs ?? [])
        setSearchStatus('success')
      } catch (error) {
        if ((error as Error).name === 'AbortError') return
        setSearchStatus('error')
      }
    }, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  async function handleSelectDoc(doc: SearchDoc) {
    const cifraUrl = `https://www.cifraclub.com.br/${doc.dns}/${doc.url}/`
    setImportingUrl(cifraUrl)

    try {
      const response = await fetch(`/api/import/cifra-club?url=${encodeURIComponent(cifraUrl)}`)

      if (!response.ok) {
        toast.error('Não foi possível importar essa cifra.')
        setImportingUrl(null)
        return
      }

      const imported = await response.json()
      sessionStorage.setItem('cifraclub_import', JSON.stringify(imported))
      router.push('/app/new?from=cifraclub')
    } catch {
      toast.error('Não foi possível importar essa cifra.')
      setImportingUrl(null)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center pt-20 px-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-md rounded-3xl overflow-hidden"
        style={{ backgroundColor: '#1e1e1e' }}
      >
        <div className="flex items-center gap-3 px-4 pt-4 pb-2">
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Pesquisar músicas..."
            className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#585757] py-2"
          />
          <button onClick={onClose} className="text-[#585757] active:opacity-60">
            <FiX size={20} />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto pb-2">
          {searchStatus === 'loading' && (
            <div className="flex justify-center py-8">
              <div className="w-5 h-5 border-2 border-[#2DDBFE] border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {searchStatus === 'error' && (
            <p className="text-center text-sm py-8" style={{ color: '#585757' }}>
              Erro ao buscar. Tente novamente.
            </p>
          )}

          {searchStatus === 'success' && docs.length === 0 && (
            <p className="text-center text-sm py-8" style={{ color: '#585757' }}>
              Nenhuma música encontrada.
            </p>
          )}

          {docs.map((doc) => {
            const cifraUrl = `https://www.cifraclub.com.br/${doc.dns}/${doc.url}/`
            const isImporting = importingUrl === cifraUrl

            return (
              <button
                key={cifraUrl}
                disabled={importingUrl !== null}
                onClick={() => handleSelectDoc(doc)}
                className="w-full flex items-center gap-3 px-4 py-3 transition-colors active:opacity-60 disabled:opacity-40"
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#2a2a2a]">
                  {doc.imgm && (
                    <Image
                      src={doc.imgm}
                      alt={doc.art}
                      width={40}
                      height={40}
                      className="object-cover w-full h-full"
                      unoptimized
                    />
                  )}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-white truncate">{doc.txt}</p>
                  <p className="text-xs truncate" style={{ color: '#585757' }}>{doc.art}</p>
                </div>
                {isImporting && (
                  <div className="w-4 h-4 border-2 border-[#2DDBFE] border-t-transparent rounded-full animate-spin shrink-0" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 1: Criar o arquivo acima**

- [ ] **Step 2: Atualizar `tabs-header.tsx`**

```tsx
// app/app/_components/tabs-header.tsx
'use client'

import { useState } from 'react'
import { FiPlus } from 'react-icons/fi'
import { LogoButton } from '@/components/logo-button'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { NovaCifraMenu } from './nova-cifra-menu'
import { CifraClubSearchModal } from './cifra-club-search-modal'

export function TabsHeader() {
  const isOnline = useOnlineStatus()
  const [showSearchModal, setShowSearchModal] = useState(false)

  return (
    <header className="px-5 pt-12 pb-5 flex items-center justify-between shrink-0">
      {isOnline ? (
        <NovaCifraMenu onSearchClick={() => setShowSearchModal(true)} />
      ) : (
        <div
          className="flex items-center gap-3 pl-1.5 pr-5 py-1.5 rounded-full font-bold opacity-30 cursor-not-allowed select-none"
          style={{ backgroundColor: '#333' }}
        >
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#222' }}
          >
            <FiPlus size={16} strokeWidth={3} style={{ color: '#777' }} />
          </span>
          <span style={{ color: '#777' }}>Nova Cifra</span>
        </div>
      )}
      <LogoButton />
      {showSearchModal && <CifraClubSearchModal onClose={() => setShowSearchModal(false)} />}
    </header>
  )
}
```

- [ ] **Step 3: Testar manualmente no browser**
  1. `npm run dev`
  2. Abrir `/app`
  3. Clicar em "Nova Cifra" → verificar que mini-menu aparece com "Criar do zero" e "Buscar no Cifra Club"
  4. Clicar em "Buscar no Cifra Club" → modal abre
  5. Digitar "aquarela" → resultados aparecem com foto, nome e artista
  6. Verificar que "Criar do zero" ainda navega para `/app/new` normalmente

- [ ] **Step 4: Commit**

```bash
git add app/app/_components/cifra-club-search-modal.tsx app/app/_components/tabs-header.tsx
git commit -m "feat: add CifraClubSearchModal and wire into TabsHeader"
```

---

### Task 5: Atualizar `CifraPageClient` para pré-preencher via sessionStorage

**Files:**
- Modify: `app/app/new/page.tsx`
- Modify: `app/app/_components/cifra-page-client.tsx`

**Interfaces:**
- Consumes: `sessionStorage.getItem('cifraclub_import')` → `{ title, artist, key, content }` (gravado pela Task 4)
- Produces: `CifraPageClient` com prop opcional `fromCifraClub?: boolean`

- [ ] **Step 1: Atualizar `new/page.tsx` para ler searchParams e passar prop**

Adicionar `searchParams` como parâmetro da page e passar `fromCifraClub` para `CifraPageClient`:

```tsx
// app/app/new/page.tsx
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraPageClient } from '../_components/cifra-page-client'

type Props = {
  searchParams: Promise<{ from?: string }>
}

export default async function NewCifraPage({ searchParams }: Props) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { viewerTheme: true },
  })

  const defaultIsDark = (user?.viewerTheme ?? 'dark') !== 'light'
  const { from } = await searchParams

  return (
    <CifraPageClient
      mode="new"
      defaultIsDark={defaultIsDark}
      fromCifraClub={from === 'cifraclub'}
    />
  )
}
```

- [ ] **Step 2: Atualizar o tipo `Props` em `cifra-page-client.tsx`**

Localizar a definição do tipo `Props` (linha ~48):

```ts
// antes
type Props =
  | { mode: 'new'; defaultIsDark?: boolean }
  | { mode: 'edit'; initialData: CifraData; defaultIsDark?: boolean }
```

Substituir por:

```ts
// depois
type Props =
  | { mode: 'new'; defaultIsDark?: boolean; fromCifraClub?: boolean }
  | { mode: 'edit'; initialData: CifraData; defaultIsDark?: boolean; fromCifraClub?: boolean }
```

- [ ] **Step 3: Adicionar `useEffect` de pré-preenchimento em `CifraPageClient`**

Logo após a linha `const savedStateRef = useRef(...)` (por volta da linha 94), adicionar o seguinte `useEffect`. Inserir antes do `useEffect` do slug (que já existe):

```ts
useEffect(() => {
  if (props.mode !== 'new' || !props.fromCifraClub) return

  const raw = sessionStorage.getItem('cifraclub_import')
  if (!raw) return

  sessionStorage.removeItem('cifraclub_import')

  try {
    const imported = JSON.parse(raw) as { title?: string; artist?: string; key?: string; content?: string }
    if (imported.title) setTitle(imported.title)
    if (imported.artist) setArtist(imported.artist)
    if (imported.key) setKey(imported.key)
    if (imported.content) setContent(imported.content)
  } catch {
    // sessionStorage corrompido — abre editor em branco normalmente
  }
}, [])
```

**Nota:** O array de dependências vazio é intencional — executa apenas no mount.

- [ ] **Step 4: Testar o fluxo completo no browser**
  1. `npm run dev`
  2. Abrir `/app`
  3. "Nova Cifra" → "Buscar no Cifra Club"
  4. Digitar "último desejo wilson"
  5. Clicar no resultado
  6. Verificar que o editor abre com título, artista, tom e conteúdo pré-preenchidos
  7. Recarregar `/app/new?from=cifraclub` diretamente → editor deve abrir em branco sem erro

- [ ] **Step 5: Rodar todos os testes**

```bash
npx jest --no-coverage
```

Esperado: todos PASS

- [ ] **Step 6: Commit final**

```bash
git add app/app/new/page.tsx app/app/_components/cifra-page-client.tsx
git commit -m "feat: pre-fill CifraPageClient from Cifra Club import via sessionStorage"
```
