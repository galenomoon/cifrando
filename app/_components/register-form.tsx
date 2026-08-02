'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import Link from 'next/link'
import { FormInput } from '@/components/form-input'
import { FormButton } from '@/components/form-button'

const schema = z.object({
  email: z.string().email('Informe um e-mail válido (ex: usuario@dominio.com)'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  username: z
    .string()
    .min(3, 'Username deve ter no mínimo 3 caracteres')
    .max(30, 'Username deve ter no máximo 30 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username deve conter apenas letras, números e _'),
  artistName: z.string().min(2, 'Nome artístico deve ter no mínimo 2 caracteres'),
})

type FormData = z.infer<typeof schema>

export function RegisterForm() {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
  })

  async function onSubmit(data: FormData) {
    setFormError(null)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const body = await response.json()
        setFormError(body.error ?? 'Erro ao criar conta')
        return
      }

      router.push('/app')
      router.refresh()
    } catch {
      toast.error('Erro de conexão. Tente novamente.')
    }
  }

  return (
    <div className="w-full max-w-[360px]">
      <h2 className="text-2xl font-light text-[#c8cdd6] mb-1 tracking-tight">Criar conta</h2>
      <p className="text-[#3a3f52] text-xs mb-10 font-mono">
        Junte-se a compositores de todo Brasil
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
        <div>
          <label className="block text-[10px] tracking-[0.15em] uppercase text-[#545870] mb-0.5 font-mono">
            Email
          </label>
          <FormInput
            {...register('email')}
            type="email"
            placeholder="seu@email.com"
            autoComplete="email"
          />
          {errors.email && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.15em] uppercase text-[#545870] mb-0.5 font-mono">
            Senha
          </label>
          <FormInput
            {...register('password')}
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
          />
          {errors.password && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.15em] uppercase text-[#545870] mb-0.5 font-mono">
            Username
          </label>
          <FormInput
            {...register('username')}
            type="text"
            placeholder="seunome"
            autoComplete="username"
          />
          {errors.username && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.username.message}</p>
          )}
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.15em] uppercase text-[#545870] mb-0.5 font-mono">
            Nome artístico
          </label>
          <FormInput
            {...register('artistName')}
            type="text"
            placeholder="Como você quer ser encontrado"
          />
          {errors.artistName && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.artistName.message}</p>
          )}
        </div>

        {formError && (
          <p className="text-[#e06c75] text-xs border border-[#e06c75]/20 bg-[#e06c75]/5 px-3 py-2 rounded-sm font-mono">
            {formError}
          </p>
        )}
      </form>

      <FormButton
        type="submit"
        disabled={isSubmitting}
        onClick={handleSubmit(onSubmit)}
        className="mt-8"
      >
        {isSubmitting ? 'Criando conta...' : 'Criar conta'}
      </FormButton>

      <p className="text-[#3a3f52] text-xs mt-8 text-center font-mono">
        Já tem uma conta?{' '}
        <Link href="/" className="text-[#2DDBFE] hover:text-[#1BC5E5] transition-colors duration-150">
          Entrar
        </Link>
      </p>
    </div>
  )
}
