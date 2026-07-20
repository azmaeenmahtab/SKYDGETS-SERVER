/**
 * Custom application error class.
 * Controllers/services throw this; error.middleware catches and shapes the response.
 */
export class ApiError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "ApiError";
    // Restore prototype chain (needed when targeting ES5/ES2015+)
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
