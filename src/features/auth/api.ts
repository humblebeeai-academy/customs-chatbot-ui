import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, call, isApiError, type Me, setCsrfToken } from '@/shared/api'

export const authKeys = { me: ['me'] as const }

/** The signed-in user, or null when signed out. A 401 here is a normal answer, not an error. */
export const meQuery = queryOptions({
  queryKey: authKeys.me,
  queryFn: async (): Promise<Me | null> => {
    try {
      const me = await call(api.GET('/me'))
      setCsrfToken(me.csrf_token)
      return me
    } catch (error) {
      if (isApiError(error, 'unauthenticated')) {
        setCsrfToken(null)
        return null
      }
      throw error
    }
  },
  staleTime: 5 * 60_000,
})

export function useMe() {
  return useQuery(meQuery)
}

function useSignedIn() {
  const queryClient = useQueryClient()
  return (me: Me) => {
    setCsrfToken(me.csrf_token)
    queryClient.setQueryData(authKeys.me, me)
  }
}

/** Clears every cached query and marks the user signed out. */
export function useSignedOut() {
  const queryClient = useQueryClient()
  return () => {
    setCsrfToken(null)
    queryClient.clear()
    queryClient.setQueryData(authKeys.me, null)
  }
}

export function useEmailStart() {
  return useMutation({
    mutationFn: (email: string) => call(api.POST('/auth/email/start', { body: { email } })),
  })
}

export function useEmailVerify() {
  const signedIn = useSignedIn()
  return useMutation({
    mutationFn: (body: { email: string; code: string }) => call(api.POST('/auth/email/verify', { body })),
    onSuccess: signedIn,
  })
}

export function useUpdateProfile() {
  const signedIn = useSignedIn()
  return useMutation({
    mutationFn: (body: { name: string; surname: string | null }) => call(api.PATCH('/me', { body })),
    onSuccess: signedIn,
  })
}

export function useSignOut() {
  const signedOut = useSignedOut()
  return useMutation({ mutationFn: () => call(api.POST('/auth/logout')), onSettled: signedOut })
}
