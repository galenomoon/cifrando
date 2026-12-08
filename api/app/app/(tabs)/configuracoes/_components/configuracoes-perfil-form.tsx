'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { toast } from 'sonner'
import { FiUser, FiAtSign } from 'react-icons/fi'
import { FormInput } from '@/components/form-input'
import { FormButton } from '@/components/form-button'

const schema = z.object({
  artistName: z.string().min(2, 'Nome artístico deve ter no mínimo 2 caracteres'),
  username: z
    .string()
    .min(3, 'Username deve ter no mínimo 3 caracteres')
    .max(30, 'Username deve ter no máximo 30 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username deve conter apenas letras, números e _'),
})

type FormData = z.infer<typeof schema>

interface Props {
  initialArtistName: string
  initialUsername: string
}

export function ConfiguracoesPerfilForm({ initialArtistName, initialUsername }: Props) {
  const [usernameError, setUsernameError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: { artistName: initialArtistName, username: initialUsername },
  })

  async function onSubmit(data: FormData) {
    setUsernameError(null)
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const body = await response.json()
        if (body.field === 'username') {
          setUsernameError(body.error)
          return
        }
        toast.error(body.error ?? 'Erro ao salvar perfil')
        return
      }

      toast.success('Perfil atualizado')
    } catch {
      toast.error('Erro de conexão. Tente novamente.')
    }
  }

  return (
    <section>
      <h3 className="text-xs font-bold tracking-widest uppercase mb-6" style={{ color: '#2DDBFE' }}>
        Perfil
      </h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-white">Nome artístico</label>
          <FormInput
            {...register('artistName')}
            icon={<FiUser size={18} />}
            error={!!errors.artistName}
            type="text"
            placeholder="Como você quer ser encontrado"
          />
          {errors.artistName && (
            <p className="text-xs px-2" style={{ color: '#e06c75' }}>{errors.artistName.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-white">Username</label>
          <FormInput
            {...register('username')}
            icon={<FiAtSign size={18} />}
            error={!!(errors.username || usernameError)}
            type="text"
            placeholder="seunome"
            autoComplete="username"
          />
          {(errors.username || usernameError) && (
            <p className="text-xs px-2" style={{ color: '#e06c75' }}>
              {errors.username?.message ?? usernameError}
            </p>
          )}
        </div>

        <FormButton type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? 'Salvando...' : 'Salvar'}
        </FormButton>
      </form>
    </section>
  )
}
