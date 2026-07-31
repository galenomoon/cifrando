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
  username: z
    .string()
    .min(3, 'Username deve ter no mínimo 3 caracteres')
    .max(30, 'Username deve ter no máximo 30 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username deve conter apenas letras, números e _'),
  artistName: z.string().min(2, 'Nome artístico deve ter no mínimo 2 caracteres'),
})

type FormData = z.infer<typeof schema>

const inputClass =
  'w-full bg-transparent border-b border-[#2a2e3d] text-[#c8cdd6] px-0 py-3.5 text-sm placeholder-[#3a3f52] focus:outline-none font-mono transition-colors duration-200 focus:border-b-[#2DDBFE]'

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
          <input
            {...register('email')}
            type="email"
            placeholder="seu@email.com"
            autoComplete="email"
            className={inputClass}
          />
          {errors.email && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.15em] uppercase text-[#545870] mb-0.5 font-mono">
            Senha
          </label>
          <input
            {...register('password')}
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            className={inputClass}
          />
          {errors.password && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.15em] uppercase text-[#545870] mb-0.5 font-mono">
            Username
          </label>
          <input
            {...register('username')}
            type="text"
            placeholder="seunome"
            autoComplete="username"
            className={inputClass}
          />
          {errors.username && (
            <p className="text-[#e06c75] text-xs mt-2 font-mono">{errors.username.message}</p>
          )}
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.15em] uppercase text-[#545870] mb-0.5 font-mono">
            Nome artístico
          </label>
          <input
            {...register('artistName')}
            type="text"
            placeholder="Como você quer ser encontrado"
            className={inputClass}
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

      <button
        type="submit"
        disabled={isSubmitting}
        onClick={handleSubmit(onSubmit)}
        className="w-full py-3.5 bg-[#2DDBFE] text-[#0f1117] text-xs font-bold tracking-[0.15em] uppercase rounded-md mt-8 hover:bg-[#1BC5E5] hover:shadow-[0_0_24px_rgba(45,219,254,0.35)] active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 font-mono"
      >
        {isSubmitting ? 'Criando conta...' : 'Criar conta'}
      </button>

      <p className="text-[#3a3f52] text-xs mt-8 text-center font-mono">
        Já tem uma conta?{' '}
        <Link
          href="/"
          className="text-[#2DDBFE] hover:text-[#1BC5E5] transition-colors duration-150"
        >
          Entrar
        </Link>
      </p>
    </div>
  )
}
