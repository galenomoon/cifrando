import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { saveSession } from '../database/meta-repository'
import { closeAccountDialog, readAccountDialogRequest } from '../stores/account-dialog-store'
import { updateSyncStatus } from '../sync/sync-status-store'
import { resetDatabase } from '../test/reset-database'
import { SyncIndicator } from './sync-indicator'

const ANA = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' }

function readDotClassName() {
  return screen.getByRole('button').querySelector('span')!.className
}

describe('Indicador de sincronização', () => {
  beforeEach(async () => {
    await resetDatabase()
    closeAccountDialog()
    updateSyncStatus('synced')
  })

  it('sem conta diz que fica só no aparelho e abre a conta ao tocar', async () => {
    render(<SyncIndicator />)
    const button = await screen.findByRole('button', { name: 'Só neste aparelho' })
    expect(readDotClassName()).toContain('bg-text-faint')
    await userEvent.click(button)
    expect(readAccountDialogRequest()).toEqual({ reason: null, onSignedIn: null, initialMode: 'sign-in' })
  })

  it('com conta mostra o estado da sincronização com a cor certa', async () => {
    await saveSession({ token: 'token-ana', user: ANA })
    render(<SyncIndicator />)
    await screen.findByRole('button', { name: 'Sincronizado' })
    expect(readDotClassName()).toContain('bg-success')
    act(() => updateSyncStatus('error'))
    expect(screen.getByRole('button', { name: 'Não sincronizou: tentando de novo' })).toBeInTheDocument()
    expect(readDotClassName()).toContain('bg-warning')
  })
})
