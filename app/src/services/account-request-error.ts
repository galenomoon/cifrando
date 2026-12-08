export class AccountRequestError extends Error {
  fieldErrors: Record<string, string>

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'AccountRequestError'
    this.fieldErrors = fieldErrors
  }
}
