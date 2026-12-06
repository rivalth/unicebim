import type { ApiErrorBody, ApiErrorCode, FieldErrors } from "@unicebim/shared";

/**
 * Error thrown for any non-2xx response from the unicebim web API.
 *
 * The API always answers with `{ message, code, requestId, issues? }`, so the
 * client can surface a Turkish message and per-field validation issues without
 * every caller re-parsing the body.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly requestId: string;
  readonly issues?: FieldErrors;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code;
    this.requestId = body.requestId;
    this.issues = body.issues;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }

  get isValidationError(): boolean {
    return this.code === "VALIDATION_ERROR";
  }

  /** First validation message for a field, if the API reported one. */
  fieldError(field: string): string | undefined {
    return this.issues?.[field]?.[0];
  }
}

/** Network/timeout failures (no HTTP response at all). */
export class NetworkError extends Error {
  readonly cause?: unknown;

  constructor(message = "Ağ hatası. Bağlantını kontrol et.", cause?: unknown) {
    super(message);
    this.name = "NetworkError";
    this.cause = cause;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}
