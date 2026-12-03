import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api, call, type Exchange, type Message, type Rating } from '@/shared/api'
import { i18n } from '@/shared/i18n'

export const chatKeys = {
  conversations: ['conversations'] as const,
  messages: (conversationId: string) => ['conversations', conversationId, 'messages'] as const,
}

export function useMessages(conversationId: string | undefined) {
  return useQuery({
    queryKey: chatKeys.messages(conversationId ?? 'none'),
    queryFn: () =>
      call(
        api.GET('/conversations/{conversationId}/messages', {
          params: { path: { conversationId: conversationId! } },
        }),
      ),
    enabled: !!conversationId,
  })
}

export type AskInput = { conversationId: string | undefined; question: string }
export type AskResult = { conversationId: string; exchange: Exchange }

/** Creates the conversation on the first question, then asks; the reply is appended to the cached messages. */
export function useAsk(onCreated: (conversationId: string) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ conversationId, question }: AskInput): Promise<AskResult> => {
      const id = conversationId ?? (await call(api.POST('/conversations'))).id
      const exchange = await call(
        api.POST('/conversations/{conversationId}/messages', {
          params: { path: { conversationId: id } },
          body: { question },
        }),
      )
      return { conversationId: id, exchange }
    },
    onSuccess: ({ conversationId, exchange }, { conversationId: before }) => {
      queryClient.setQueryData<Message[]>(chatKeys.messages(conversationId), (old = []) => [
        ...old,
        exchange.question,
        exchange.answer,
      ])
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversations, exact: true })
      if (!before) onCreated(conversationId)
    },
  })
}

export type FeedbackInput = { messageId: string; rating: Rating; comment?: string }

/** Saves a rating; the cached message shows it at once and rolls back if the save fails. */
export function useFeedback(conversationId: string) {
  const queryClient = useQueryClient()
  const key = chatKeys.messages(conversationId)
  const setRating = (messageId: string, rating: Rating | null) =>
    queryClient.setQueryData<Message[]>(key, (old) =>
      old?.map((m) => (m.id === messageId ? { ...m, feedback: rating } : m)),
    )
  return useMutation({
    mutationFn: ({ messageId, rating, comment }: FeedbackInput) =>
      call(
        api.PUT('/messages/{messageId}/feedback', {
          params: { path: { messageId } },
          body: comment ? { rating, comment } : { rating },
        }),
      ),
    onMutate: ({ messageId, rating }) => {
      const before =
        queryClient.getQueryData<Message[]>(key)?.find((m) => m.id === messageId)?.feedback ?? null
      setRating(messageId, rating)
      return { before }
    },
    onSuccess: () => toast.success(i18n.t('chat.feedback.thanks')),
    onError: (_error, { messageId }, context) => {
      setRating(messageId, context?.before ?? null)
      toast.error(i18n.t('chat.feedback.failed'))
    },
  })
}
