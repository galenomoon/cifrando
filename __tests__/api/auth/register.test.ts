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
