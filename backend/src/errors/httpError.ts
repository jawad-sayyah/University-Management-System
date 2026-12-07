export class HttpError extends Error {
  public readonly statusCode: number

  constructor(statusCode: number, message: string) {
    super(message) // sets this.message
    this.statusCode = statusCode
    this.name = 'HttpError'
  }

  static badRequest(message: string) {
    return new HttpError(400, message)
  }

  static unauthorized(message = 'Authentication required') {
    return new HttpError(401, message)
  }

  static forbidden(message = 'You do not have permission to perform this action') {
    return new HttpError(403, message)
  }

  static notFound(resource: string) {
    return new HttpError(404, `${resource} not found`)
  }

  static conflict(message: string) {
    return new HttpError(409, message)
  }
}