# Cifras CRUD Endpoints Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implementar criação, visualização, edição e deleção de cifras com TDD.

**Architecture:** Next.js 16 App Router Route Handlers. Auth via `getUserIdFromRequest` helper. Params dinâmicos são `Promise` no Next.js 16 — sempre `await context.params`.

**Tech Stack:** Next.js 16, Prisma 7, Jest + ts-jest

## Global Constraints

- Next.js 16: `context.params` é `Promise<{ id: string }>` — sempre `await context.params`
- Auth via cookie `token` lido com `request.cookies.get('token')?.value`
- Sem `password` em nenhum response
- Nenhum comentário no código
- Arquivos: kebab-case | código: camelCase

---

### Task 1: lib/auth.ts — helper de autenticação

**Files:**
- Create: `lib/auth.ts`
- Test: inline (sem arquivo de teste separado — é utilitário puro usado nos testes das routes)

**Interfaces:**
- Produces: `getUserIdFromRequest(request: NextRequest): string | null`

- [ ] **Criar `lib/auth.ts`**

```ts
import { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/jwt'

export function getUserIdFromRequest(request: NextRequest): string | null {
  const token = request.cookies.get('token')?.value
  if (!token) return null
  const payload = verifyToken(token)
  return payload?.userId ?? null
}
```

- [ ] **Commit**

```bash
git add lib/auth.ts
git commit -m "feat: add getUserIdFromRequest auth helper"
```

---

### Task 2: POST /api/cifras — criar cifra

**Files:**
- Create: `__tests__/api/cifras/create.test.ts`
- Create: `app/api/cifras/route.ts`

**Interfaces:**
- Consumes: `getUserIdFromRequest` de `lib/auth.ts`
- Produces: `POST /api/cifras` → `201 { cifra: Cifra }`

- [ ] **Escrever o teste**

`__tests__/api/cifras/create.test.ts`:
```ts
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/cifras/route'
import { signToken } from '@/lib/jwt'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    cifra: { create: jest.fn() },
  },
}))

import { prisma } from '@/lib/prisma'

const mockCreate = prisma.cifra.create as jest.Mock

function makeRequest(body: object, token?: string) {
  const request = new NextRequest('http://localhost/api/cifras', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
  if (token) request.cookies.set('token', token)
  return request
}

const validToken = signToken({ userId: 'user1' })

const fakeCifra = {
  id: 'cid1', title: 'Aquarela', artist: 'Toquinho',
  key: 'G', capo: 0, content: 'G\nAquarela', isPublic: false,
  userId: 'user1', createdAt: new Date(), updatedAt: new Date(),
}

describe('POST /api/cifras', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when not authenticated', async () => {
    const response = await POST(makeRequest({ title: 'Aquarela', content: 'G\nAqua' }))
    expect(response.status).toBe(401)
  })

  it('returns 400 when required fields are missing', async () => {
    const response = await POST(makeRequest({ title: 'Aquarela' }, validToken))
    expect(response.status).toBe(400)
  })

  it('returns 201 with created cifra on success', async () => {
    mockCreate.mockResolvedValue(fakeCifra)
    const response = await POST(makeRequest(
      { title: 'Aquarela', content: 'G\nAqua', artist: 'Toquinho', key: 'G', capo: 0 },
      validToken
    ))
    expect(response.status).toBe(201)
    const body = await response.json()
    expect(body.cifra.title).toBe('Aquarela')
    expect(body.cifra.userId).toBe('user1')
  })
})
```

- [ ] **Rodar e verificar que FALHA**

```bash
npx jest __tests__/api/cifras/create.test.ts --no-coverage
```

- [ ] **Implementar `app/api/cifras/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const body = await request.json()
  const { title, content, artist, key, capo, isPublic } = body

  if (!title || !content) {
    return NextResponse.json(
      { error: 'Título e conteúdo são obrigatórios' },
      { status: 400 }
    )
  }

  const cifra = await prisma.cifra.create({
    data: {
      title,
      content,
      artist: artist ?? null,
      key: key ?? null,
      capo: capo ?? 0,
      isPublic: isPublic ?? false,
      userId,
    },
  })

  return NextResponse.json({ cifra }, { status: 201 })
}
```

- [ ] **Rodar e verificar que PASSA**

```bash
npx jest __tests__/api/cifras/create.test.ts --no-coverage
```

Esperado: 3 testes passando.

- [ ] **Commit**

```bash
git add app/api/cifras/ __tests__/api/cifras/create.test.ts
git commit -m "feat: add POST /api/cifras with tests"
```

---

### Task 3: GET, PATCH, DELETE /api/cifras/[id]

**Files:**
- Create: `__tests__/api/cifras/[id]/route.test.ts`
- Create: `app/api/cifras/[id]/route.ts`

**Interfaces:**
- Consumes: `getUserIdFromRequest` de `lib/auth.ts`
- Produces:
  - `GET /api/cifras/[id]` → `200 { cifra }` (público: sem auth; privado: owner only)
  - `PATCH /api/cifras/[id]` → `200 { cifra }` (owner only)
  - `DELETE /api/cifras/[id]` → `204` (owner only)

- [ ] **Escrever o teste**

`__tests__/api/cifras/[id]/route.test.ts`:
```ts
import { NextRequest } from 'next/server'
import { GET, PATCH, DELETE } from '@/app/api/cifras/[id]/route'
import { signToken } from '@/lib/jwt'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    cifra: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}))

import { prisma } from '@/lib/prisma'

const mockFindUnique = prisma.cifra.findUnique as jest.Mock
const mockUpdate = prisma.cifra.update as jest.Mock
const mockDelete = prisma.cifra.delete as jest.Mock

const ownerToken = signToken({ userId: 'owner1' })
const otherToken = signToken({ userId: 'other1' })

const publicCifra = {
  id: 'cid1', title: 'Aquarela', artist: 'Toquinho',
  key: 'G', capo: 0, content: 'G\nAquarela', isPublic: true,
  userId: 'owner1', createdAt: new Date(), updatedAt: new Date(),
}

const privateCifra = { ...publicCifra, isPublic: false }

function makeRequest(method: string, token?: string, body?: object) {
  const request = new NextRequest('http://localhost/api/cifras/cid1', {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'Content-Type': 'application/json' } : {},
  })
  if (token) request.cookies.set('token', token)
  return request
}

const ctx = { params: Promise.resolve({ id: 'cid1' }) }

describe('GET /api/cifras/[id]', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 404 when cifra does not exist', async () => {
    mockFindUnique.mockResolvedValue(null)
    const response = await GET(makeRequest('GET'), ctx)
    expect(response.status).toBe(404)
  })

  it('returns 200 for public cifra without auth', async () => {
    mockFindUnique.mockResolvedValue(publicCifra)
    const response = await GET(makeRequest('GET'), ctx)
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.cifra.title).toBe('Aquarela')
  })

  it('returns 403 for private cifra when not owner', async () => {
    mockFindUnique.mockResolvedValue(privateCifra)
    const response = await GET(makeRequest('GET', otherToken), ctx)
    expect(response.status).toBe(403)
  })

  it('returns 200 for private cifra when owner', async () => {
    mockFindUnique.mockResolvedValue(privateCifra)
    const response = await GET(makeRequest('GET', ownerToken), ctx)
    expect(response.status).toBe(200)
  })
})

describe('PATCH /api/cifras/[id]', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when not authenticated', async () => {
    const response = await PATCH(makeRequest('PATCH'), ctx)
    expect(response.status).toBe(401)
  })

  it('returns 404 when cifra does not exist', async () => {
    mockFindUnique.mockResolvedValue(null)
    const response = await PATCH(makeRequest('PATCH', ownerToken, { title: 'New' }), ctx)
    expect(response.status).toBe(404)
  })

  it('returns 403 when not owner', async () => {
    mockFindUnique.mockResolvedValue(publicCifra)
    const response = await PATCH(makeRequest('PATCH', otherToken, { title: 'New' }), ctx)
    expect(response.status).toBe(403)
  })

  it('returns 200 with updated cifra when owner', async () => {
    mockFindUnique.mockResolvedValue(publicCifra)
    mockUpdate.mockResolvedValue({ ...publicCifra, title: 'New Title' })
    const response = await PATCH(makeRequest('PATCH', ownerToken, { title: 'New Title' }), ctx)
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.cifra.title).toBe('New Title')
  })
})

describe('DELETE /api/cifras/[id]', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when not authenticated', async () => {
    const response = await DELETE(makeRequest('DELETE'), ctx)
    expect(response.status).toBe(401)
  })

  it('returns 404 when cifra does not exist', async () => {
    mockFindUnique.mockResolvedValue(null)
    const response = await DELETE(makeRequest('DELETE', ownerToken), ctx)
    expect(response.status).toBe(404)
  })

  it('returns 403 when not owner', async () => {
    mockFindUnique.mockResolvedValue(publicCifra)
    const response = await DELETE(makeRequest('DELETE', otherToken), ctx)
    expect(response.status).toBe(403)
  })

  it('returns 204 when owner deletes successfully', async () => {
    mockFindUnique.mockResolvedValue(publicCifra)
    mockDelete.mockResolvedValue(publicCifra)
    const response = await DELETE(makeRequest('DELETE', ownerToken), ctx)
    expect(response.status).toBe(204)
  })
})

```

- [ ] **Rodar e verificar que FALHA**

```bash
npx jest "__tests__/api/cifras/\[id\]/route.test.ts" --no-coverage
```

- [ ] **Implementar `app/api/cifras/[id]/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)

  const cifra = await prisma.cifra.findUnique({ where: { id } })

  if (!cifra) {
    return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  }

  if (!cifra.isPublic && cifra.userId !== userId) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  return NextResponse.json({ cifra })
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const cifra = await prisma.cifra.findUnique({ where: { id } })

  if (!cifra) {
    return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  }

  if (cifra.userId !== userId) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  const body = await request.json()
  const { title, content, artist, key, capo, isPublic } = body

  const updatedCifra = await prisma.cifra.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(artist !== undefined && { artist }),
      ...(key !== undefined && { key }),
      ...(capo !== undefined && { capo }),
      ...(isPublic !== undefined && { isPublic }),
    },
  })

  return NextResponse.json({ cifra: updatedCifra })
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const cifra = await prisma.cifra.findUnique({ where: { id } })

  if (!cifra) {
    return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  }

  if (cifra.userId !== userId) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  await prisma.cifra.delete({ where: { id } })

  return new NextResponse(null, { status: 204 })
}
```

- [ ] **Rodar e verificar que PASSA**

```bash
npx jest "__tests__/api/cifras/\[id\]/route.test.ts" --no-coverage
```

Esperado: 12 testes passando.

- [ ] **Rodar todos os testes**

```bash
npx jest --no-coverage
```

Esperado: 23 testes passando (11 anteriores + 3 + 8).

- [ ] **Commit**

```bash
git add app/api/cifras/[id]/ "__tests__/api/cifras/[id]/route.test.ts"
git commit -m "feat: add GET, PATCH, DELETE /api/cifras/[id] with tests"
```
