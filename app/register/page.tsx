import { RegisterForm } from '../_components/register-form'

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-[#0f1117]">
      <div className="flex items-center gap-2.5 mb-12">
        <span className="text-[#e8b84a]">◆</span>
        <span className="text-[#c8cdd6] text-sm font-semibold tracking-[0.22em] uppercase">
          cifrando
        </span>
      </div>
      <RegisterForm />
    </div>
  )
}
