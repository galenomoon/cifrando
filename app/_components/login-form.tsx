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
})

type FormData = z.infer<typeof schema>

export function LoginForm() {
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
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const body = await response.json()
        setFormError(body.error ?? 'Erro ao fazer login')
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
      <h2 className="text-2xl font-light text-[#c8cdd6] mb-1 tracking-tight">Bem-vindo</h2>
      <p className="text-[#3a3f52] text-xs mb-10 font-mono">Entre com sua conta para continuar</p>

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
            autoComplete="current-password"
          />
          {errors.password && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.password.message}</p>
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
        {isSubmitting ? 'Entrando...' : 'Entrar'}
      </FormButton>

      <p className="text-[#3a3f52] text-xs mt-8 text-center font-mono">
        Não tem conta?{' '}
        <Link href="/register" className="text-[#2DDBFE] hover:text-[#1BC5E5] transition-colors duration-150">
          Criar conta
        </Link>
      </p>
    </div>
  )
}
