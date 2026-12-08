import { validateLogin } from '@cifrando/core'
import { useAccountForm } from '../hooks/use-account-form'
import { signIn } from '../services/account-actions'
import { FormField } from './form-field'
import { PrimaryButton } from './primary-button'

type SignInFormProps = {
  onSignedIn: () => void
}

export function SignInForm({ onSignedIn }: SignInFormProps) {
  const form = useAccountForm({ initialValues: { email: '', password: '' }, validate: validateLogin, submit: signIn, onSuccess: onSignedIn })
  return (
    <form noValidate onSubmit={form.submitForm}>
      <FormField label="Email" name="email" type="email" autoComplete="email" value={form.values.email} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('email')} />
      <FormField label="Senha" name="password" type="password" autoComplete="current-password" value={form.values.password} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('password')} />
      {form.formError && <p role="alert" className="mb-3 text-[13px] text-danger">{form.formError}</p>}
      <PrimaryButton type="submit" disabled={form.isSubmitting} className="w-full">
        {form.isSubmitting ? 'Entrando…' : 'Entrar'}
      </PrimaryButton>
    </form>
  )
}
