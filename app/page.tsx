import { ChordPreview } from './_components/chord-preview'
import { LoginForm } from './_components/login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex bg-[#0f1117]">
      <div className="hidden md:flex flex-col justify-between p-12 w-[420px] shrink-0 bg-[#080b10] border-r border-[#1a1e2c]">
        <div>
          <div className="flex items-center gap-2.5 mb-16">
            <span className="text-[#2DDBFE] text-base leading-none">◆</span>
            <span className="text-[#c8cdd6] text-xs font-bold tracking-[0.28em] uppercase font-mono">
              CIFRANDO
            </span>
          </div>
          <h1 className="text-3xl font-light text-[#c8cdd6] leading-[1.4]">
            Escreva suas cifras.<br />
            Toque em qualquer tom.
          </h1>
        </div>
        <ChordPreview />
      </div>

      <div
        className="flex-1 flex flex-col items-center justify-center p-8"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 0% 100%, rgba(45,219,254,0.05) 0%, transparent 70%), #0f1117',
        }}
      >
        <div className="flex items-center gap-2.5 mb-12 md:hidden">
          <span className="text-[#2DDBFE] text-base leading-none">◆</span>
          <span className="text-[#c8cdd6] text-xs font-bold tracking-[0.28em] uppercase font-mono">
            CIFRANDO
          </span>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
