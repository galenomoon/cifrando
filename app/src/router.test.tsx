import { describe, expect, it } from 'vitest'
import { createAppRouter } from './router'

describe('roteador do app', () => {
  it('abre na biblioteca usando o endereço do navegador', () => {
    const router = createAppRouter()
    expect(router.state.location.pathname).toBe('/')
    expect(router.routes.map(route => route.path)).toEqual(['/', '/palco/:setlistId/:itemIndex', '/letra/:token', '/plateia/:token', '/baixar', '*'])
    router.dispose()
  })
})
