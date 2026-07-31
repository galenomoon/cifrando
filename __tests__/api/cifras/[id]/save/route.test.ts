import { NextRequest } from 'next/server'
import { POST, PATCH, DELETE } from '@/app/api/cifras/[id]/save/route'
import { signToken } from '@/lib/jwt'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    cifra: { findUnique: jest.fn() },
    savedCifra: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}))

import { prisma } from '@/lib/prisma'

const mockCifraFindUnique = prisma.cifra.findUnique as jest.Mock
const mockSavedFindUnique = prisma.savedCifra.findUnique as jest.Mock
const mockSavedCreate = prisma.savedCifra.create as jest.Mock
const mockSavedUpdate = prisma.savedCifra.update as jest.Mock
const mockSavedDelete = prisma.savedCifra.delete as jest.Mock

const userToken = signToken({ userId: 'user1' })

const publicCifra = {
  id: 'cid1', title: 'Aquarela', isPublic: true, userId: 'owner1',
}

const privateCifra = { ...publicCifra, isPublic: false }

const savedCifra = {
  id: 'sid1', userId: 'user1', cifraId: 'cid1',
  transposeOffset: 0, capo: 0, savedAt: new Date(),
}

function makeRequest(method: string, token?: string, body?: object) {
  const request = new NextRequest('http://localhost/api/cifras/cid1/save', {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'Content-Type': 'application/json' } : {},
  })
  if (token) request.cookies.set('token', token)
  return request
}

const ctx = { params: Promise.resolve({ id: 'cid1' }) }

describe('POST /api/cifras/[id]/save', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when not authenticated', async () => {
    const response = await POST(makeRequest('POST'), ctx)
    expect(response.status).toBe(401)
  })

  it('returns 404 when cifra does not exist', async () => {
    mockCifraFindUnique.mockResolvedValue(null)
    const response = await POST(makeRequest('POST', userToken), ctx)
    expect(response.status).toBe(404)
  })

  it('returns 403 when cifra is private and user is not the owner', async () => {
    mockCifraFindUnique.mockResolvedValue(privateCifra)
    const response = await POST(makeRequest('POST', userToken), ctx)
    expect(response.status).toBe(403)
  })

  it('returns 409 when cifra is already saved', async () => {
    mockCifraFindUnique.mockResolvedValue(publicCifra)
    mockSavedFindUnique.mockResolvedValue(savedCifra)
    const response = await POST(makeRequest('POST', userToken), ctx)
    expect(response.status).toBe(409)
  })

  it('returns 201 with savedCifra on success', async () => {
    mockCifraFindUnique.mockResolvedValue(publicCifra)
    mockSavedFindUnique.mockResolvedValue(null)
    mockSavedCreate.mockResolvedValue(savedCifra)
    const response = await POST(makeRequest('POST', userToken), ctx)
    expect(response.status).toBe(201)
    const body = await response.json()
    expect(body.savedCifra.cifraId).toBe('cid1')
    expect(body.savedCifra.userId).toBe('user1')
  })
})

describe('PATCH /api/cifras/[id]/save', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when not authenticated', async () => {
    const response = await PATCH(makeRequest('PATCH'), ctx)
    expect(response.status).toBe(401)
  })

  it('returns 404 when saved cifra does not exist', async () => {
    mockSavedFindUnique.mockResolvedValue(null)
    const response = await PATCH(makeRequest('PATCH', userToken, { transposeOffset: 2 }), ctx)
    expect(response.status).toBe(404)
  })

  it('returns 200 with updated savedCifra on success', async () => {
    mockSavedFindUnique.mockResolvedValue(savedCifra)
    mockSavedUpdate.mockResolvedValue({ ...savedCifra, transposeOffset: 2, capo: 1 })
    const response = await PATCH(
      makeRequest('PATCH', userToken, { transposeOffset: 2, capo: 1 }),
      ctx
    )
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.savedCifra.transposeOffset).toBe(2)
    expect(body.savedCifra.capo).toBe(1)
  })
})

describe('DELETE /api/cifras/[id]/save', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when not authenticated', async () => {
    const response = await DELETE(makeRequest('DELETE'), ctx)
    expect(response.status).toBe(401)
  })

  it('returns 404 when saved cifra does not exist', async () => {
    mockSavedFindUnique.mockResolvedValue(null)
    const response = await DELETE(makeRequest('DELETE', userToken), ctx)
    expect(response.status).toBe(404)
  })

  it('returns 204 on successful unsave', async () => {
    mockSavedFindUnique.mockResolvedValue(savedCifra)
    mockSavedDelete.mockResolvedValue(savedCifra)
    const response = await DELETE(makeRequest('DELETE', userToken), ctx)
    expect(response.status).toBe(204)
  })
})
