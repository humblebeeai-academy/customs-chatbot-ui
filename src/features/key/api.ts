import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api, call, type Me } from '@/shared/api'
import { authKeys } from '@/features/auth'

const setKey = (me: Me | null | undefined, key: Me['key']) => (me ? { ...me, key } : me)

/** Sends the pasted key to the backend once; it is never kept in browser storage. */
export function useSaveKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (key: string) => call(api.PUT('/openrouter/key', { body: { key } })),
    onSuccess: (key) => queryClient.setQueryData<Me | null>(authKeys.me, (me) => setKey(me, key)),
  })
}

export function useDisconnectKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => call(api.DELETE('/openrouter/key')),
    onSuccess: () =>
      queryClient.setQueryData<Me | null>(authKeys.me, (me) => setKey(me, { connected: false, last4: null })),
  })
}

export const KEY_PATTERN = /^sk-or-[A-Za-z0-9_-]{14,194}$/
