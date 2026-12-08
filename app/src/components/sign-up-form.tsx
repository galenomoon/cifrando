import { validateRegistration } from '@cifrando/core'
import { useAccountForm } from '../hooks/use-account-form'
import { signUp } from '../services/account-actions'
import { FormField } from './form-field'
import { PrimaryButton } from './primary-button'

type SignUpFormProps = {
  onSignedUp: () => void
}

export function SignUpForm({ onSignedUp }: SignUpFormProps) {
  const form = useAccountForm({
    initialValues: { email: '', username: '', artistName: '', password: '' },
    validate: validateRegistration,
    submit: signUp,
    onSuccess: onSignedUp,
  })
  return (
    <form noValidate onSubmit={form.submitForm}>
      <FormField label="Email" name="email" type="email" autoComplete="email" value={form.values.email} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('email')} />
      <FormField label="Nome de usuário" name="username" autoComplete="username" placeholder="@seunome" value={form.values.username} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('username')} />
      <FormField label="Nome artístico" name="artistName" autoComplete="name" value={form.values.artistName} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('artistName')} />
      <FormField label="Senha" name="password" type="password" autoComplete="new-password" value={form.values.password} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('password')} />
      {form.formError && <p role="alert" className="mb-3 text-[13px] text-danger">{form.formError}</p>}
      <PrimaryButton type="submit" disabled={form.isSubmitting} className="w-full">
        {form.isSubmitting ? 'Criando…' : 'Criar conta'}
      </PrimaryButton>
    </form>
  )
}
