import { beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../database/meta-repository'
import { closeAccountDialog, readAccountDialogRequest } from '../stores/account-dialog-store'
import { resetDatabase } from '../test/reset-database'
import { requireAccount } from './require-account'

const SESSION = { token: 'token-ana', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana' } }

describe('requireAccount', () => {
  beforeEach(async () => {
    closeAccountDialog()
    await resetDatabase()
  })

  it('com conta segue direto', async () => {
    await saveSession(SESSION)
    const continueWithAccount = vi.fn()
    await requireAccount('Para publicar', continueWithAccount)
    expect(continueWithAccount).toHaveBeenCalledWith(SESSION)
    expect(readAccountDialogRequest()).toBeNull()
  })

  it('sem conta pede para entrar e só segue depois que a sessão existe', async () => {
    const continueWithAccount = vi.fn()
    await requireAccount('Para publicar', continueWithAccount)
    const request = readAccountDialogRequest()
    expect(request?.reason).toBe('Para publicar')
    await request?.onSignedIn?.()
    expect(continueWithAccount).not.toHaveBeenCalled()
    await saveSession(SESSION)
    await request?.onSignedIn?.()
    expect(continueWithAccount).toHaveBeenCalledWith(SESSION)
  })
})
