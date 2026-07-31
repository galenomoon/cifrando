import { ChordPreview } from './_components/chord-preview'
import { LoginForm } from './_components/login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex bg-[#0f1117]">
      <div className="hidden md:flex flex-col justify-between p-12 bg-[#161922] border-r border-[#2a2e3d] w-[44%] shrink-0">
        <div>
          <div className="flex items-center gap-2.5 mb-14">
            <span className="text-[#e8b84a] text-base leading-none">◆</span>
            <span className="text-[#c8cdd6] text-sm font-semibold tracking-[0.22em] uppercase">
              cifrando
            </span>
          </div>
          <h1 className="text-2xl font-light text-[#c8cdd6] leading-relaxed mb-2">
            Escreva suas cifras.
          </h1>
          <p className="text-[#545870] text-sm leading-relaxed">
            Toque em qualquer tom.
          </p>
        </div>
        <ChordPreview />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="flex items-center gap-2.5 mb-12 md:hidden">
          <span className="text-[#e8b84a]">◆</span>
          <span className="text-[#c8cdd6] text-sm font-semibold tracking-[0.22em] uppercase">
            cifrando
          </span>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
