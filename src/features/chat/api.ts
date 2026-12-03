import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api, call, type Conversation, type Exchange, type Message, type Rating } from '@/shared/api'
import { i18n } from '@/shared/i18n'
import { historyKeys } from '@/features/history'

export function useMessages(conversationId: string | undefined) {
  return useQuery({
    queryKey: historyKeys.messages(conversationId ?? 'none'),
    queryFn: () =>
      call(
        api.GET('/conversations/{conversationId}/messages', {
          params: { path: { conversationId: conversationId! } },
        }),
      ),
    enabled: !!conversationId,
  })
}

export type AskInput = { conversationId: string; question: string }

/** Asks in an existing conversation; the stored question and reply are appended to the cached messages. */
export function useAsk() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ conversationId, question }: AskInput): Promise<Exchange> =>
      call(
        api.POST('/conversations/{conversationId}/messages', {
          params: { path: { conversationId } },
          body: { question },
        }),
      ),
    onSuccess: async (exchange, { conversationId }) => {
      const key = historyKeys.messages(conversationId)
      await queryClient.cancelQueries({ queryKey: key }) // a slower GET must not overwrite the new messages
      queryClient.setQueryData<Message[]>(key, (old = []) => [...old, exchange.question, exchange.answer])
      queryClient.setQueryData<Conversation[]>(
        historyKeys.all,
        (list) => list && [exchange.conversation, ...list.filter((c) => c.id !== exchange.conversation.id)],
      )
    },
  })
}

export type FeedbackInput = { messageId: string; rating: Rating; comment?: string }

/** Saves a rating; the cached message shows it at once and rolls back if the save fails. */
export function useFeedback(conversationId: string) {
  const queryClient = useQueryClient()
  const key = historyKeys.messages(conversationId)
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
