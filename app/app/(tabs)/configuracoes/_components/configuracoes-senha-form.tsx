'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { toast } from 'sonner'
import { FiLock } from 'react-icons/fi'
import { FormInput } from '@/components/form-input'
import { FormButton } from '@/components/form-button'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual'),
    newPassword: z.string().min(6, 'Nova senha deve ter no mínimo 6 caracteres'),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmNewPassword'],
  })

type FormData = z.infer<typeof schema>

export function ConfiguracoesSenhaForm() {
  const [currentPasswordError, setCurrentPasswordError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
  })

  async function onSubmit(data: FormData) {
    setCurrentPasswordError(null)
    try {
      const response = await fetch('/api/user/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: data.currentPassword, newPassword: data.newPassword }),
      })

      if (!response.ok) {
        const body = await response.json()
        if (body.field === 'currentPassword') {
          setCurrentPasswordError(body.error)
          return
        }
        toast.error(body.error ?? 'Erro ao alterar senha')
        return
      }

      toast.success('Senha alterada com sucesso')
      reset()
    } catch {
      toast.error('Erro de conexão. Tente novamente.')
    }
  }

  return (
    <section>
      <h3 className="text-xs font-bold tracking-widest uppercase mb-6" style={{ color: '#2DDBFE' }}>
        Senha
      </h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-white">Senha atual</label>
          <FormInput
            {...register('currentPassword')}
            icon={<FiLock size={18} />}
            error={!!(errors.currentPassword || currentPasswordError)}
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
          />
          {(errors.currentPassword || currentPasswordError) && (
            <p className="text-xs px-2" style={{ color: '#e06c75' }}>
              {errors.currentPassword?.message ?? currentPasswordError}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-white">Nova senha</label>
          <FormInput
            {...register('newPassword')}
            icon={<FiLock size={18} />}
            error={!!errors.newPassword}
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
          />
          {errors.newPassword && (
            <p className="text-xs px-2" style={{ color: '#e06c75' }}>{errors.newPassword.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-white">Confirmar nova senha</label>
          <FormInput
            {...register('confirmNewPassword')}
            icon={<FiLock size={18} />}
            error={!!errors.confirmNewPassword}
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
          />
          {errors.confirmNewPassword && (
            <p className="text-xs px-2" style={{ color: '#e06c75' }}>{errors.confirmNewPassword.message}</p>
          )}
        </div>

        <FormButton type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? 'Alterando...' : 'Alterar senha'}
        </FormButton>
      </form>
    </section>
  )
}
