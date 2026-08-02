'use client'

import { useRouter } from 'next/navigation'
import { FormButton } from '@/components/form-button'

export function ConfiguracoesLogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  return (
    <FormButton variant="destructive" onClick={handleLogout}>
      Sair da conta
    </FormButton>
  )
}
