import { DEFAULT_LIBRARY_SORT_MODE } from '@cifrando/core'
import type { PublicProfileLink } from '@cifrando/core'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { database } from './cifrando-database'
import { clearSession, readLibrarySortMode, readSession, readSyncCursor, saveLibrarySortMode, saveSession, saveSessionProfileLinks, saveSyncCursor, updateSessionUser } from './meta-repository'

const SESSION = { token: 'token-ana', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana' } }

describe('dados do aparelho', () => {
  beforeEach(resetDatabase)

  it('sem sessão, atualizar o usuário não cria sessão', async () => {
    await updateSessionUser({ artistName: 'Ana Lima' })
    expect(await readSession()).toBeNull()
  })

  it('não regrava a sessão quando nada mudou', async () => {
    await saveSession(SESSION)
    const putSpy = vi.spyOn(database.meta, 'put')
    await updateSessionUser({ artistName: 'Ana' })
    expect(putSpy).not.toHaveBeenCalled()
    putSpy.mockRestore()
  })

  it('guarda os links do perfil na sessão e esquece a sessão ao sair', async () => {
    await saveSession(SESSION)
    const profileLinks: PublicProfileLink[] = [{ platform: 'instagram', url: 'https://instagram.com/ana' }]
    await saveSessionProfileLinks(profileLinks)
    expect((await readSession())?.user.profileLinks).toEqual(profileLinks)
    await clearSession()
    expect(await readSession()).toBeNull()
  })

  it('cursor de sync começa vazio e guarda o último', async () => {
    expect(await readSyncCursor()).toBeNull()
    await saveSyncCursor(42)
    expect(await readSyncCursor()).toBe(42)
  })

  it('ordem da biblioteca volta para o padrão quando o valor guardado não existe', async () => {
    expect(await readLibrarySortMode()).toBe(DEFAULT_LIBRARY_SORT_MODE)
    await database.meta.put({ key: 'librarySort', value: 'inexistente' })
    expect(await readLibrarySortMode()).toBe(DEFAULT_LIBRARY_SORT_MODE)
    await saveLibrarySortMode('updated')
    expect(await readLibrarySortMode()).toBe('updated')
  })
})
