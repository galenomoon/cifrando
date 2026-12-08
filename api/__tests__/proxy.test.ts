import { NextRequest } from 'next/server'
import { proxy } from '@/proxy'

function makeRequest(method: string, origin?: string) {
  const headers = origin ? { origin } : undefined
  return new NextRequest('http://localhost/api/search/cifra-club?q=x', { method, headers })
}

describe('proxy de CORS', () => {
  it('libera o app Android no preflight', () => {
    const response = proxy(makeRequest('OPTIONS', 'https://localhost'))
    expect(response.status).toBe(204)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('https://localhost')
    expect(response.headers.get('Access-Control-Allow-Headers')).toContain('Authorization')
  })

  it('libera o app Android nas requisições normais', () => {
    const response = proxy(makeRequest('GET', 'capacitor://localhost'))
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('capacitor://localhost')
  })

  it('não libera outras origens', () => {
    const response = proxy(makeRequest('GET', 'https://outro-site.com'))
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull()
  })

  it('requisição da mesma origem passa sem cabeçalhos extras', () => {
    const response = proxy(makeRequest('GET'))
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull()
  })
})
