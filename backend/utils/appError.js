/** Class representing operational app error */

class AppError extends Error {
  /**
   * Extends Error class for requests and responses.
   * @param {string}
   * @param {number}
   */
  constructor(msg, code) {
    super(msg);
    this.statusCode = code;
    this.status =
      code >= 400 ? `Client/Server Error: ${code}` : `Error code: ${code}`;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
