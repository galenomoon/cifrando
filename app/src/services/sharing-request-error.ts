export class SharingRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SharingRequestError'
  }
}
