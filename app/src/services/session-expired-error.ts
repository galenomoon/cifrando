export class SessionExpiredError extends Error {
  constructor() {
    super('A sessão deste aparelho terminou')
    this.name = 'SessionExpiredError'
  }
}
