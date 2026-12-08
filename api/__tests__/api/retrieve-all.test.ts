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
