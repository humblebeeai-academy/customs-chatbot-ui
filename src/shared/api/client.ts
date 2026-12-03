import createClient, { type Middleware } from 'openapi-fetch'
import { env } from '@/shared/config/env'
import { ApiError, toApiError } from './errors'
import type { paths } from './schema'

const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
let csrfToken: string | null = null

/** Set from GET /me; sent on every write so a cross-site form cannot act as the user. */
export function setCsrfToken(token: string | null) {
  csrfToken = token
}

const csrf: Middleware = {
  onRequest({ request }) {
    if (csrfToken && UNSAFE.has(request.method)) request.headers.set('X-CSRF-Token', csrfToken)
    return request
  },
}

export const api = createClient<paths>({
  baseUrl: env.apiBaseUrl,
  credentials: 'include',
  fetch: (request) => globalThis.fetch(request), // late lookup so mock servers that patch fetch still apply
})
api.use(csrf)

/** Unwraps an openapi-fetch result: returns data or throws ApiError. */
export async function call<T>(
  promise: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  let result: Awaited<typeof promise>
  try {
    result = await promise
  } catch {
    throw new ApiError('network_error', 0, 'Network request failed')
  }
  if (!result.response.ok) throw toApiError(result.response.status, result.error)
  return result.data as T
}
