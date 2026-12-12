import type { FieldErrors } from '@cifrando/core'
import { hasFieldErrors } from '@cifrando/core'
import { useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { AccountRequestError } from '../services/account-request-error'
import { OfflineError } from '../services/offline-error'

type AccountFormOptions<Values extends Record<string, string>> = {
  initialValues: Values
  validate: (values: Values) => FieldErrors<Extract<keyof Values, string>>
  submit: (values: Values) => Promise<unknown>
  onSuccess: () => void
  offlineMessage?: string
}

const DEFAULT_OFFLINE_MESSAGE = 'Sem conexão. Conecte-se para entrar; o que está no aparelho continua aqui.'

function describeSubmitFailure(error: unknown, offlineMessage: string) {
  if (error instanceof OfflineError) return offlineMessage
  if (error instanceof AccountRequestError) return error.message
  return 'Não deu para completar agora. Tente de novo em instantes.'
}

export function useAccountForm<Values extends Record<string, string>>({ initialValues, validate, submit, onSuccess, offlineMessage = DEFAULT_OFFLINE_MESSAGE }: AccountFormOptions<Values>) {
  const [values, setValues] = useState(initialValues)
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set())
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const validationErrors = validate(values) as Record<string, string | undefined>

  function readFieldError(field: Extract<keyof Values, string>) {
    if (serverErrors[field]) return serverErrors[field]
    if (!touchedFields.has(field)) return undefined
    return validationErrors[field]
  }

  function changeField(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setValues(current => ({ ...current, [name]: value }))
    setServerErrors(current => ({ ...current, [name]: '' }))
  }

  function touchField(event: FocusEvent<HTMLInputElement>) {
    const { name } = event.target
    setTouchedFields(current => new Set(current).add(name))
  }

  async function submitForm(event: FormEvent) {
    event.preventDefault()
    setTouchedFields(new Set(Object.keys(values)))
    if (hasFieldErrors(validate(values))) return
    setIsSubmitting(true)
    setFormError(null)
    try {
      await submit(values)
      onSuccess()
    } catch (error) {
      const fieldErrors = error instanceof AccountRequestError ? error.fieldErrors : {}
      setServerErrors(fieldErrors)
      if (Object.keys(fieldErrors).length === 0) setFormError(describeSubmitFailure(error, offlineMessage))
    }
    setIsSubmitting(false)
  }

  return { values, readFieldError, changeField, touchField, submitForm, formError, isSubmitting }
}
