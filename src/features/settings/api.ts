import { useMutation } from '@tanstack/react-query'
import { useSignedOut } from '@/features/auth'
import { api, call } from '@/shared/api'

export function useDeleteAccount() {
  const signedOut = useSignedOut()
  return useMutation({ mutationFn: () => call(api.DELETE('/me')), onSuccess: signedOut })
}
