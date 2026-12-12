import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readFollowLogic, toggleFollowLogic } from '../stores/follow-logic-store'
import { receiveMidiSyncMessage } from '../stores/midi-sync-store'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'

const START = [0xfa]
const STOP = [0xfc]

function readLogicStatusLink() {
  return screen.getByRole('link', { name: /Logic/ })
}

describe('status do Logic na barra inferior (app de Mac)', () => {
  beforeEach(async () => {
    Object.assign(window, { __TAURI_INTERNALS__: {} })
    if (!readFollowLogic()) toggleFollowLogic()
    await resetDatabase()
  })

  afterEach(() => {
    Reflect.deleteProperty(window, '__TAURI_INTERNALS__')
    if (readFollowLogic()) toggleFollowLogic()
  })

  it('mostra que está sem sinal até o Logic mandar MIDI, e depois o compasso tocando ou parado', async () => {
    renderAppAt('/ajustes')
    expect(await screen.findByText('Logic sem sinal')).toBeInTheDocument()
    expect(readLogicStatusLink()).toHaveAttribute('href', '/ajustes')
    expect(readLogicStatusLink().querySelector('.lucide-circle-help')).not.toBeNull()
    act(() => receiveMidiSyncMessage(START))
    expect(readLogicStatusLink()).toHaveTextContent('Logic · compasso 1')
    expect(readLogicStatusLink().querySelector('.lucide-play')).not.toBeNull()
    act(() => receiveMidiSyncMessage(STOP))
    expect(readLogicStatusLink().querySelector('.lucide-pause')).not.toBeNull()
  })

  it('com o acompanhamento desligado, não mostra nada', async () => {
    toggleFollowLogic()
    renderAppAt('/ajustes')
    await screen.findByRole('switch', { name: 'Sincronizar com o Logic' })
    expect(screen.queryByText(/Logic sem sinal|Logic · compasso/)).not.toBeInTheDocument()
  })
})
