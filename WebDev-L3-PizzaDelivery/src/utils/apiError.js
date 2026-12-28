/**
 * AppError Class to create operational errors with a status code.
 *
 * Two properties carry the "what went wrong" signal:
 *   - `message` : human-readable / machine-readable string (kept for
 *     backward compatibility — the whole codebase throws with `code`
 *     as the second arg, and existing callers read `error.message`).
 *   - `code`    : the same string, exposed as a distinct property so the
 *     global errorHandler can map it to the API response's `error.code`
 *     field without having to guess.
 *
 * Without `this.code`, `errorHandler.getErrorCode()` fell through to
 * `internal_error` for every operational error — a real bug caught
 * while verifying the mustChangePassword flow returned
 * "password_change_required" with the wrong code.
 */
export class AppError extends Error {
  constructor(status, code, message = code) {
    super(message);

    // STEP 1: Preserve the original signal under both keys.
    this.status = status;
    this.code = code;
    this.isOperational = true;

    // STEP 2: Also keep `name` distinct from the generic "Error" so
    // logError can distinguish AppError from unknown crashes.
    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Helper function to throw errors in a cleaner way
 * @param {number} status - HTTP status code (e.g., 400, 404, 401)
 * @param {string} code - Machine-readable error code (e.g., 'user_not_found')
 */
export const createAppError = (status, code) => {
  return new AppError(status, code);
};

export { AppError as ApiError };
