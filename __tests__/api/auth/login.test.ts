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
