import { validateAccountProfile } from '@cifrando/core'
import { FormField } from '../../../components/form-field'
import { PrimaryButton } from '../../../components/primary-button'
import { useAccountForm } from '../../../hooks/use-account-form'
import type { AccountUser } from '../../../services/account-session'
import { updateAccountProfile } from '../../../services/account-settings-api'
import { showToast } from '../../../stores/toast-store'

type ProfileSettingsFormProps = {
  user: AccountUser
}

export function ProfileSettingsForm({ user }: ProfileSettingsFormProps) {
  const form = useAccountForm({
    initialValues: { artistName: user.artistName, username: user.username, email: user.email },
    validate: validateAccountProfile,
    submit: updateAccountProfile,
    onSuccess: () => showToast('Perfil salvo'),
    offlineMessage: 'Sem conexão: seus dados de conta só mudam com internet',
  })
  return (
    <form noValidate onSubmit={form.submitForm}>
      <FormField label="Nome artístico" name="artistName" autoComplete="name" value={form.values.artistName} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('artistName')} />
      <FormField label="Nome de usuário" name="username" autoComplete="username" value={form.values.username} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('username')} />
      <FormField label="Email" name="email" type="email" autoComplete="email" value={form.values.email} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('email')} />
      {form.formError && <p role="alert" className="mb-3 text-[13px] text-danger">{form.formError}</p>}
      <PrimaryButton type="submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? 'Salvando…' : 'Salvar perfil'}
      </PrimaryButton>
    </form>
  )
}
