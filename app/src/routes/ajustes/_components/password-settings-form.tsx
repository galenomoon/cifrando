import { useState } from 'react'
import { showToast } from '../../../stores/toast-store'
import { PasswordFields } from './password-fields'

export function PasswordSettingsForm() {
  const [generation, setGeneration] = useState(0)

  function finishPasswordChange() {
    showToast('Senha trocada · os outros aparelhos vão pedir para entrar de novo')
    setGeneration(current => current + 1)
  }

  return <PasswordFields key={generation} onChanged={finishPasswordChange} />
}
