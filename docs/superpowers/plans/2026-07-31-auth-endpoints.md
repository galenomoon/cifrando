# Auth Endpoints Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement register, login e retrieve-all com JWT em cookie httpOnly, usando TDD.

**Architecture:** Next.js 16 App Router Route Handlers. Prisma + PostgreSQL. JWT assinado salvo em cookie httpOnly. Testes unitários com Jest mockando o Prisma client.

**Tech Stack:** Next.js 16, Prisma, PostgreSQL, bcryptjs, jsonwebtoken, Jest + ts-jest

## Global Constraints

- Next.js 16: `cookies()` de `next/headers` é async — sempre `await cookies()`
- Route handlers leem cookie via `request.cookies.get('token')?.value` (não `next/headers`) para simplificar testes
- Nenhum comentário no código
- Arquivos: kebab-case | código: camelCase
- Sem `password` no response de nenhum endpoint

---

### Task 1: Setup de dependências, Prisma schema e variáveis de ambiente

**Files:**
- Create: `prisma/schema.prisma`
- Create: `.env`
- Create: `.env.example`

- [ ] **Instalar dependências de produção**

```bash
cd /Users/guilhermegaleno/Desktop/dev/my-projects/cifrando
npm install @prisma/client bcryptjs jsonwebtoken
```

- [ ] **Instalar dependências de desenvolvimento**

```bash
npm install -D prisma @types/bcryptjs @types/jsonwebtoken jest @types/jest ts-jest jest-environment-node
```

- [ ] **Inicializar Prisma**

```bash
npx prisma init --datasource-provider postgresql
```

- [ ] **Substituir schema.prisma pelo schema do projeto**

`prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id          String       @id @default(cuid())
  email       String       @unique
  username    String       @unique
  artistName  String
  password    String
  createdAt   DateTime     @default(now())
  cifras      Cifra[]
  savedCifras SavedCifra[]
}

model Cifra {
  id        String       @id @default(cuid())
  title     String
  artist    String?
  key       String?
  capo      Int          @default(0)
  content   String
  isPublic  Boolean      @default(false)
  userId    String
  user      User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  savedBy   SavedCifra[]
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
}

model SavedCifra {
  id              String   @id @default(cuid())
  userId          String
  cifraId         String
  transposeOffset Int      @default(0)
  capo            Int      @default(0)
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  cifra           Cifra    @relation(fields: [cifraId], references: [id], onDelete: Cascade)
  savedAt         DateTime @default(now())

  @@unique([userId, cifraId])
}
```

- [ ] **Criar `.env`** (substituir pela connection string real)

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cifrando"
JWT_SECRET="sua-chave-secreta-aqui-troque-em-producao"
```

- [ ] **Criar `.env.example`**

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your-secret-key"
```

- [ ] **Gerar Prisma client**

```bash
npx prisma generate
```

- [ ] **Rodar migration**

```bash
npx prisma migrate dev --name init
```

- [ ] **Commit**

```bash
git add prisma/ .env.example package.json package-lock.json
git commit -m "chore: setup prisma schema and dependencies"
```

---

### Task 2: Setup Jest + utilitários lib/

**Files:**
- Create: `jest.config.ts`
- Create: `lib/prisma.ts`
- Create: `lib/jwt.ts`
- Create: `lib/password.ts`

- [ ] **Criar `jest.config.ts`**

```ts
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}

export default createJestConfig(config)
```

- [ ] **Criar `lib/prisma.ts`**

```ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Criar `lib/jwt.ts`**

```ts
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET!

export function signToken(payload: { userId: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string }
  } catch {
    return null
  }
}
```

- [ ] **Criar `lib/password.ts`**

```ts
import bcrypt from 'bcryptjs'

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}
```

- [ ] **Verificar que Jest está configurado corretamente**

```bash
npx jest --listTests
```

Esperado: lista vazia sem erros de configuração.

- [ ] **Commit**

```bash
git add jest.config.ts lib/
git commit -m "chore: add jest config and auth utilities"
```

---

### Task 3: POST /api/auth/register

**Files:**
- Create: `__tests__/api/auth/register.test.ts`
- Create: `app/api/auth/register/route.ts`

**Interfaces:**
- Produces: `POST /api/auth/register` → `201 { user: { id, email, username, artistName, createdAt } }` + cookie `token`

- [ ] **Escrever o teste**

`__tests__/api/auth/register.test.ts`:
```ts
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/register/route'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  },
}))

import { prisma } from '@/lib/prisma'

const mockFindFirst = prisma.user.findFirst as jest.Mock
const mockCreate = prisma.user.create as jest.Mock

function makeRequest(body: object) {
  return new NextRequest('http://localhost/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('POST /api/auth/register', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 400 when required fields are missing', async () => {
    const response = await POST(makeRequest({ email: 'a@a.com' }))
    expect(response.status).toBe(400)
  })

  it('returns 409 when email is already taken', async () => {
    mockFindFirst.mockResolvedValue({ id: '1', email: 'taken@a.com', username: 'other' })
    const response = await POST(makeRequest({
      email: 'taken@a.com', password: 'pass123', username: 'new', artistName: 'Artist',
    }))
    expect(response.status).toBe(409)
    const body = await response.json()
    expect(body.error).toMatch(/email/)
  })

  it('returns 409 when username is already taken', async () => {
    mockFindFirst.mockResolvedValue({ id: '1', email: 'other@a.com', username: 'taken' })
    const response = await POST(makeRequest({
      email: 'new@a.com', password: 'pass123', username: 'taken', artistName: 'Artist',
    }))
    expect(response.status).toBe(409)
    const body = await response.json()
    expect(body.error).toMatch(/username/)
  })

  it('returns 201 with user data and sets token cookie on success', async () => {
    mockFindFirst.mockResolvedValue(null)
    mockCreate.mockResolvedValue({
      id: 'cuid1', email: 'new@a.com', username: 'newuser',
      artistName: 'Artist Name', createdAt: new Date('2026-01-01'),
    })
    const response = await POST(makeRequest({
      email: 'new@a.com', password: 'pass123', username: 'newuser', artistName: 'Artist Name',
    }))
    expect(response.status).toBe(201)
    const body = await response.json()
    expect(body.user.email).toBe('new@a.com')
    expect(body.user.password).toBeUndefined()
    expect(response.headers.get('set-cookie')).toMatch(/token=/)
  })
})
```

- [ ] **Rodar e verificar que FALHA**

```bash
npx jest __tests__/api/auth/register.test.ts --no-coverage
```

Esperado: erro de módulo não encontrado.

- [ ] **Implementar `app/api/auth/register/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/password'
import { signToken } from '@/lib/jwt'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { email, password, username, artistName } = body

  if (!email || !password || !username || !artistName) {
    return NextResponse.json(
      { error: 'Todos os campos são obrigatórios' },
      { status: 400 }
    )
  }

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  })

  if (existingUser) {
    const field = existingUser.email === email ? 'email' : 'username'
    return NextResponse.json(
      { error: `${field} já está em uso` },
      { status: 409 }
    )
  }

  const hashedPassword = await hashPassword(password)
  const user = await prisma.user.create({
    data: { email, password: hashedPassword, username, artistName },
    select: { id: true, email: true, username: true, artistName: true, createdAt: true },
  })

  const token = signToken({ userId: user.id })

  const response = NextResponse.json({ user }, { status: 201 })
  response.cookies.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return response
}
```

- [ ] **Rodar e verificar que PASSA**

```bash
npx jest __tests__/api/auth/register.test.ts --no-coverage
```

Esperado: 4 testes passando.

- [ ] **Commit**

```bash
git add app/api/auth/register/ __tests__/api/auth/register.test.ts
git commit -m "feat: add POST /api/auth/register with tests"
```

---

### Task 4: POST /api/auth/login

**Files:**
- Create: `__tests__/api/auth/login.test.ts`
- Create: `app/api/auth/login/route.ts`

**Interfaces:**
- Consumes: `signToken({ userId })` de `lib/jwt.ts`, `comparePassword` de `lib/password.ts`
- Produces: `POST /api/auth/login` → `200 { user: { id, email, username, artistName } }` + cookie `token`

- [ ] **Escrever o teste**

`__tests__/api/auth/login.test.ts`:
```ts
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/login/route'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}))

jest.mock('@/lib/password', () => ({
  comparePassword: jest.fn(),
}))

import { prisma } from '@/lib/prisma'
import { comparePassword } from '@/lib/password'

const mockFindUnique = prisma.user.findUnique as jest.Mock
const mockCompare = comparePassword as jest.Mock

function makeRequest(body: object) {
  return new NextRequest('http://localhost/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
}

const fakeUser = {
  id: 'cuid1',
  email: 'user@a.com',
  username: 'user1',
  artistName: 'Artist',
  password: 'hashed',
}

describe('POST /api/auth/login', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 400 when fields are missing', async () => {
    const response = await POST(makeRequest({ email: 'a@a.com' }))
    expect(response.status).toBe(400)
  })

  it('returns 401 when user does not exist', async () => {
    mockFindUnique.mockResolvedValue(null)
    const response = await POST(makeRequest({ email: 'no@a.com', password: 'pass' }))
    expect(response.status).toBe(401)
  })

  it('returns 401 when password is wrong', async () => {
    mockFindUnique.mockResolvedValue(fakeUser)
    mockCompare.mockResolvedValue(false)
    const response = await POST(makeRequest({ email: 'user@a.com', password: 'wrong' }))
    expect(response.status).toBe(401)
  })

  it('returns 200 with user data and sets token cookie on success', async () => {
    mockFindUnique.mockResolvedValue(fakeUser)
    mockCompare.mockResolvedValue(true)
    const response = await POST(makeRequest({ email: 'user@a.com', password: 'correct' }))
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.user.email).toBe('user@a.com')
    expect(body.user.password).toBeUndefined()
    expect(response.headers.get('set-cookie')).toMatch(/token=/)
  })
})
```

- [ ] **Rodar e verificar que FALHA**

```bash
npx jest __tests__/api/auth/login.test.ts --no-coverage
```

- [ ] **Implementar `app/api/auth/login/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword } from '@/lib/password'
import { signToken } from '@/lib/jwt'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { email, password } = body

  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email e senha são obrigatórios' },
      { status: 400 }
    )
  }

  const user = await prisma.user.findUnique({ where: { email } })

  if (!user) {
    return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 })
  }

  const passwordMatch = await comparePassword(password, user.password)

  if (!passwordMatch) {
    return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 })
  }

  const token = signToken({ userId: user.id })

  const response = NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      artistName: user.artistName,
    },
  })

  response.cookies.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return response
}
```

- [ ] **Rodar e verificar que PASSA**

```bash
npx jest __tests__/api/auth/login.test.ts --no-coverage
```

Esperado: 4 testes passando.

- [ ] **Commit**

```bash
git add app/api/auth/login/ __tests__/api/auth/login.test.ts
git commit -m "feat: add POST /api/auth/login with tests"
```

---

### Task 5: GET /api/retrieve-all

**Files:**
- Create: `__tests__/api/retrieve-all.test.ts`
- Create: `app/api/retrieve-all/route.ts`

**Interfaces:**
- Consumes: `verifyToken(token)` de `lib/jwt.ts` → `{ userId: string } | null`
- Produces: `GET /api/retrieve-all` → `200 { cifras: Cifra[], savedCifras: SavedCifra[] }`

- [ ] **Escrever o teste**

`__tests__/api/retrieve-all.test.ts`:
```ts
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/retrieve-all/route'
import { signToken } from '@/lib/jwt'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    cifra: { findMany: jest.fn() },
    savedCifra: { findMany: jest.fn() },
  },
}))

import { prisma } from '@/lib/prisma'

const mockCifraFindMany = prisma.cifra.findMany as jest.Mock
const mockSavedFindMany = prisma.savedCifra.findMany as jest.Mock

function makeRequest(token?: string) {
  const request = new NextRequest('http://localhost/api/retrieve-all')
  if (token) {
    request.cookies.set('token', token)
  }
  return request
}

describe('GET /api/retrieve-all', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when token cookie is missing', async () => {
    const response = await GET(makeRequest())
    expect(response.status).toBe(401)
  })

  it('returns 401 when token is invalid', async () => {
    const response = await GET(makeRequest('invalid-token'))
    expect(response.status).toBe(401)
  })

  it('returns 200 with cifras and savedCifras when token is valid', async () => {
    const token = signToken({ userId: 'user1' })
    mockCifraFindMany.mockResolvedValue([{ id: 'c1', title: 'Aquarela' }])
    mockSavedFindMany.mockResolvedValue([])

    const response = await GET(makeRequest(token))
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.cifras).toHaveLength(1)
    expect(body.savedCifras).toHaveLength(0)
  })
})
```

- [ ] **Rodar e verificar que FALHA**

```bash
npx jest __tests__/api/retrieve-all.test.ts --no-coverage
```

- [ ] **Implementar `app/api/retrieve-all/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/jwt'

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value

  if (!token) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const payload = verifyToken(token)

  if (!payload) {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  const [cifras, savedCifras] = await Promise.all([
    prisma.cifra.findMany({
      where: { userId: payload.userId },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.savedCifra.findMany({
      where: { userId: payload.userId },
      include: {
        cifra: {
          select: {
            id: true, title: true, artist: true, key: true, capo: true,
            content: true, isPublic: true, userId: true, createdAt: true,
            updatedAt: true,
            user: { select: { username: true, artistName: true } },
          },
        },
      },
      orderBy: { savedAt: 'desc' },
    }),
  ])

  return NextResponse.json({ cifras, savedCifras })
}
```

- [ ] **Rodar e verificar que PASSA**

```bash
npx jest __tests__/api/retrieve-all.test.ts --no-coverage
```

Esperado: 3 testes passando.

- [ ] **Rodar todos os testes**

```bash
npx jest --no-coverage
```

Esperado: 11 testes passando (4 + 4 + 3).

- [ ] **Commit**

```bash
git add app/api/retrieve-all/ __tests__/api/retrieve-all.test.ts
git commit -m "feat: add GET /api/retrieve-all with tests"
```

---

### Task 6: proxy.ts (proteção de rotas /app/**)

**Files:**
- Create: `proxy.ts`

- [ ] **Criar `proxy.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/jwt'

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const payload = token ? verifyToken(token) : null

  if (!payload) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/app/:path*'],
}
```

- [ ] **Commit**

```bash
git add proxy.ts
git commit -m "feat: add proxy to protect /app routes"
```
