// Errors that map to RFC 9457 problem details. Every service answers errors with application/problem+json.
export class ApiError extends Error {
  constructor(status, title, extra) {
    super(title);
    this.status = status;
    this.title = title;
    this.extra = extra;
  }
}

export class TxConflict extends Error {}

export class AlreadyExists extends Error {}

export const badRequest = (detail, errors) => new ApiError(400, 'The request is invalid', { detail, errors });
export const unauthorized = () => new ApiError(401, 'Authentication is missing or invalid', {});
export const forbidden = () => new ApiError(403, "The caller's role or ownership does not allow this operation", {});
export const notFound = () => new ApiError(404, 'The resource does not exist', {});
export const conflict = (detail, extra) => new ApiError(409, 'The request conflicts with the current state of the resource', { detail, ...extra });
export const unavailable = (detail) => new ApiError(503, 'A dependency is unavailable; retry later', { detail });

// The body never carries a stack trace, a secret or card data.
export function toProblem(err) {
  const body = { type: 'about:blank', title: err.title, status: err.status, ...err.extra };
  return { status: err.status, headers: { 'content-type': 'application/problem+json' }, body };
}
