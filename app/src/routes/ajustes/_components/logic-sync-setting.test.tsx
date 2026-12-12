import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { receiveMidiSyncMessage } from '../../../stores/midi-sync-store'
import { LogicSyncSetting } from './logic-sync-setting'

const START = [0xfa]
const STOP = [0xfc]
const JUMP_TO_BAR_33 = [0xf2, 0, 4]

describe('Sincronizar com o Logic', () => {
  it('mostra os passos ao ligar, o estado do Logic enquanto recebe sinal, e esconde ao desligar', async () => {
    render(<LogicSyncSetting />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('switch', { name: 'Sincronizar com o Logic' }))
    expect(screen.getByRole('status')).toHaveTextContent('Ainda sem sinal do Logic. Siga os passos abaixo uma vez.')
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(0)
    act(() => receiveMidiSyncMessage(START))
    expect(screen.getByRole('status')).toHaveTextContent('Recebendo do Logic: tocando no compasso 1.')
    act(() => {
      receiveMidiSyncMessage(STOP)
      receiveMidiSyncMessage(JUMP_TO_BAR_33)
    })
    expect(screen.getByRole('status')).toHaveTextContent('Recebendo do Logic: parado no compasso 33.')
    await userEvent.click(screen.getByRole('switch', { name: 'Sincronizar com o Logic' }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
