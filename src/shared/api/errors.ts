import type { ErrorCode } from './types'

const KNOWN: ReadonlySet<string> = new Set<ErrorCode>([
  'unauthenticated',
  'csrf_failed',
  'code_invalid',
  'code_expired',
  'key_missing',
  'key_invalid',
  'key_no_credit',
  'rate_limited',
  'too_long',
  'not_found',
  'backend_error',
])

/** Every failed API call becomes an ApiError with a known code; the UI switches on `code`, never on text. */
export class ApiError extends Error {
  readonly code: ErrorCode | 'network_error'
  readonly status: number

  constructor(code: ErrorCode | 'network_error', status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export function toApiError(status: number, body: unknown): ApiError {
  if (
    body &&
    typeof body === 'object' &&
    'code' in body &&
    typeof body.code === 'string' &&
    KNOWN.has(body.code)
  ) {
    const message = 'message' in body && typeof body.message === 'string' ? body.message : body.code
    return new ApiError(body.code as ErrorCode, status, message)
  }
  return new ApiError(status === 401 ? 'unauthenticated' : 'backend_error', status, `HTTP ${status}`)
}

export function isApiError(error: unknown, code?: ApiError['code']): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.code === code)
}
