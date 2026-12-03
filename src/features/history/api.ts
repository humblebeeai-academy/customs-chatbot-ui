import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, call, type Conversation } from '@/shared/api'

export const historyKeys = {
  all: ['conversations'] as const,
  messages: (conversationId: string) => ['conversations', conversationId, 'messages'] as const,
}

export function useConversations() {
  return useQuery({
    queryKey: historyKeys.all,
    queryFn: () => call(api.GET('/conversations')),
  })
}

export function useCreateConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => call(api.POST('/conversations')),
    onSuccess: (created) => {
      queryClient.setQueryData<Conversation[]>(historyKeys.all, (list) => list && [created, ...list])
      queryClient.setQueryData(historyKeys.messages(created.id), [])
    },
  })
}

export function useRenameConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      call(
        api.PATCH('/conversations/{conversationId}', {
          params: { path: { conversationId: id } },
          body: { title },
        }),
      ),
    onSuccess: (renamed) =>
      queryClient.setQueryData<Conversation[]>(historyKeys.all, (list) =>
        list?.map((c) => (c.id === renamed.id ? renamed : c)),
      ),
  })
}

export function useDeleteConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      call(api.DELETE('/conversations/{conversationId}', { params: { path: { conversationId: id } } })),
    onSuccess: (_, id) => {
      queryClient.setQueryData<Conversation[]>(historyKeys.all, (list) => list?.filter((c) => c.id !== id))
      queryClient.removeQueries({ queryKey: historyKeys.messages(id) })
    },
  })
}
