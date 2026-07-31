'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import Link from 'next/link'

const schema = z.object({
  email: z.string().email('Informe um e-mail válido (ex: usuario@dominio.com)'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

type FormData = z.infer<typeof schema>

const inputClass =
  'w-full bg-[#0f1117] border border-[#2a2e3d] text-[#c8cdd6] px-3 py-2.5 text-sm placeholder-[#545870] focus:outline-none focus:border-[#e8b84a] transition-colors duration-150 rounded-sm font-mono'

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
    <div className="w-full max-w-sm">
      <h2 className="text-[#c8cdd6] text-lg font-medium mb-8 tracking-wide">Entrar</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-[#545870] text-[10px] tracking-widest uppercase">
            Email
          </label>
          <input
            {...register('email')}
            type="email"
            placeholder="seu@email.com"
            autoComplete="email"
            className={inputClass}
          />
          {errors.email && (
            <p className="text-[#e06c75] text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-[#545870] text-[10px] tracking-widest uppercase">
            Senha
          </label>
          <input
            {...register('password')}
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            className={inputClass}
          />
          {errors.password && (
            <p className="text-[#e06c75] text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        {formError && (
          <p className="text-[#e06c75] text-xs border border-[#e06c75]/20 bg-[#e06c75]/5 px-3 py-2 rounded-sm">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#e8b84a] text-[#0f1117] py-2.5 text-sm font-semibold tracking-wide hover:bg-[#d4a53e] active:bg-[#c0942e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 rounded-sm mt-1"
        >
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="text-[#545870] text-xs mt-8 text-center">
        Não tem uma conta?{' '}
        <Link
          href="/register"
          className="text-[#e8b84a] hover:text-[#d4a53e] transition-colors duration-150"
        >
          Criar conta
        </Link>
      </p>
    </div>
  )
}
