import { NextRequest } from 'next/server'

export function buildJsonRequest(path: string, body: unknown, token?: string, method = 'POST') {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', 'User-Agent': 'jest' }
  if (token) headers.Authorization = `Bearer ${token}`
  return new NextRequest(`http://localhost${path}`, { method, body: JSON.stringify(body), headers })
}

export function buildAuthorizedRequest(path: string, token: string, method = 'GET') {
  return new NextRequest(`http://localhost${path}`, { method, headers: { Authorization: `Bearer ${token}` } })
}
