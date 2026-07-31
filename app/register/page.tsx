import { RegisterForm } from '../_components/register-form'

export default function RegisterPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-8"
      style={{
        background:
          'radial-gradient(ellipse 70% 50% at 0% 100%, rgba(45,219,254,0.05) 0%, transparent 70%), #0f1117',
      }}
    >
      <div className="flex items-center gap-2.5 mb-12">
        <span className="text-[#2DDBFE] text-base leading-none">◆</span>
        <span className="text-[#c8cdd6] text-xs font-bold tracking-[0.28em] uppercase font-mono">
          CIFRANDO
        </span>
      </div>
      <RegisterForm />
    </div>
  )
}
