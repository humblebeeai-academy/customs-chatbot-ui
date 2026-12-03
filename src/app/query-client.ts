import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { authKeys } from '@/features/auth'
import { isApiError } from '@/shared/api'
import { i18n } from '@/shared/i18n'

const NO_RETRY = new Set([
  'unauthenticated',
  'not_found',
  'key_missing',
  'key_invalid',
  'key_no_credit',
  'too_long',
])

export function createQueryClient() {
  // A 401 from any call while signed in means the session expired: say so and let the guard send the user to sign in.
  const onError = (error: unknown) => {
    if (!isApiError(error, 'unauthenticated') || !client.getQueryData(authKeys.me)) return
    client.setQueryData(authKeys.me, null)
    toast.error(i18n.t('errors.unauthenticated'))
  }
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failures, error) => failures < 2 && !(isApiError(error) && NO_RETRY.has(error.code)),
      },
      mutations: { retry: false },
    },
  })
  return client
}
