export class AccountRequiredError extends Error {
  constructor() {
    super('Esta música é privada: entre com a conta que recebeu o convite')
    this.name = 'AccountRequiredError'
  }
}
