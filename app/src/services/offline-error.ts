export class OfflineError extends Error {
  constructor() {
    super('Sem conexão com a internet')
    this.name = 'OfflineError'
  }
}
