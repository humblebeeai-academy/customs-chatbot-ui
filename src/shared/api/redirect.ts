import { env } from '@/shared/config/env'

/**
 * Google sign-in and OpenRouter connect are full-page redirects through the backend.
 * The mock service worker cannot see page navigations, so with mocks on the handler is called with fetch.
 */
export async function goToBackend(path: '/auth/google/login' | '/openrouter/connect'): Promise<void> {
  const url = `${env.apiBaseUrl}${path}`
  if (env.useMocks) await fetch(url, { credentials: 'include', redirect: 'manual' })
  else window.location.assign(url)
}
