import { validatePasswordChange } from '@cifrando/core'
import { FormField } from '../../../components/form-field'
import { PrimaryButton } from '../../../components/primary-button'
import { useAccountForm } from '../../../hooks/use-account-form'
import { changeAccountPassword } from '../../../services/account-settings-api'

type PasswordFieldsProps = {
  onChanged: () => void
}

export function PasswordFields({ onChanged }: PasswordFieldsProps) {
  const form = useAccountForm({
    initialValues: { currentPassword: '', newPassword: '' },
    validate: validatePasswordChange,
    submit: changeAccountPassword,
    onSuccess: onChanged,
    offlineMessage: 'Sem conexão: a senha só muda com internet',
  })
  return (
    <form noValidate onSubmit={form.submitForm}>
      <FormField label="Senha atual" name="currentPassword" type="password" autoComplete="current-password" value={form.values.currentPassword} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('currentPassword')} />
      <FormField label="Nova senha" name="newPassword" type="password" autoComplete="new-password" value={form.values.newPassword} onChange={form.changeField} onBlur={form.touchField} errorMessage={form.readFieldError('newPassword')} />
      {form.formError && <p role="alert" className="mb-3 text-[13px] text-danger">{form.formError}</p>}
      <PrimaryButton type="submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? 'Trocando…' : 'Trocar senha'}
      </PrimaryButton>
    </form>
  )
}
