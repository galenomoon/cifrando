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
