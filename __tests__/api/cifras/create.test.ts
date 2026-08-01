import { NextRequest } from 'next/server'
import { POST } from '@/app/api/cifras/route'
import { signToken } from '@/lib/jwt'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    cifra: { create: jest.fn(), findFirst: jest.fn() },
  },
}))

import { prisma } from '@/lib/prisma'

const mockCreate = prisma.cifra.create as jest.Mock
const mockFindFirst = prisma.cifra.findFirst as jest.Mock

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
    mockFindFirst.mockResolvedValue(null)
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
