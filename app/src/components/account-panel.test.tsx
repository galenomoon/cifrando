import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../database/cifrando-database'
import { openAccountDialog, readAccountDialogRequest } from '../stores/account-dialog-store'
import { resetDatabase } from '../test/reset-database'
import { AccountPanel } from './account-panel'

const actions = vi.hoisted(() => ({ signOut: vi.fn(), requestSync: vi.fn() }))

vi.mock('../services/account-actions', () => ({ signOut: actions.signOut }))
vi.mock('../sync/sync-scheduler', () => ({ requestSync: actions.requestSync }))

const SESSION = { token: 'token-ana', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' } }

function renderPanel() {
  const onSignedOut = vi.fn()
  const router = createMemoryRouter(
    [
      { path: '/', element: <AccountPanel session={SESSION} onSignedOut={onSignedOut} /> },
      { path: '/ajustes', element: <p>Página de ajustes</p> },
    ],
    { initialEntries: ['/'] },
  )
  render(<RouterProvider router={router} />)
  return { onSignedOut, router }
}

describe('Painel da conta', () => {
  beforeEach(async () => {
    await resetDatabase()
    vi.clearAllMocks()
  })

  it('leva aos ajustes da conta fechando a janela', async () => {
    openAccountDialog()
    const { router } = renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'Ajustes da conta' }))
    expect(router.state.location.pathname).toBe('/ajustes')
    expect(readAccountDialogRequest()).toBeNull()
  })

  it('sincroniza na hora quando pedido', async () => {
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'Sincronizar agora' }))
    expect(actions.requestSync).toHaveBeenCalledWith(0)
  })

  it('sai direto quando não há nada pendente', async () => {
    actions.signOut.mockResolvedValue({ status: 'signed-out' })
    const { onSignedOut } = renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'Sair deste aparelho' }))
    expect(actions.signOut).toHaveBeenCalledWith({ discardPendingChanges: false })
    expect(onSignedOut).toHaveBeenCalled()
  })

  it('avisa da única alteração pendente e só sai ao confirmar, descartando', async () => {
    actions.signOut.mockResolvedValueOnce({ status: 'has-pending-changes', pendingCount: 1 })
    const { onSignedOut } = renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'Sair deste aparelho' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Ainda há 1 alteração sem enviar. Se sair agora, elas se perdem.')
    expect(onSignedOut).not.toHaveBeenCalled()
    actions.signOut.mockResolvedValueOnce({ status: 'signed-out' })
    await userEvent.click(screen.getByRole('button', { name: 'Sair mesmo assim' }))
    expect(actions.signOut).toHaveBeenLastCalledWith({ discardPendingChanges: true })
    expect(onSignedOut).toHaveBeenCalled()
  })

  it('conta as alterações pendentes no plural', async () => {
    actions.signOut.mockResolvedValue({ status: 'has-pending-changes', pendingCount: 3 })
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'Sair deste aparelho' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Ainda há 3 alterações sem enviar.')
  })

  it('mostra a fila de envio só para consulta', async () => {
    await database.setlists.put({ id: 'show', name: 'Bar do Zé', eventDate: null, notes: '', createdAt: 1, updatedAt: 5, role: 'owner', members: [], dirty: 1 })
    renderPanel()
    const queue = await screen.findByRole('region', { name: 'Fila de envio' })
    expect(queue).toHaveTextContent('Bar do Zé')
    expect(queue).toHaveTextContent('Repertório')
    expect(queue.querySelector('button')).toBeNull()
  })
})
