import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  ApiError,
  api,
  call,
  ndjson,
  type AskEvent,
  type AskStage,
  type Conversation,
  type Exchange,
  type Message,
  type Rating,
  toApiError,
} from '@/shared/api'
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

/** Streams one question; calls onStage as the server reports each step and resolves with the stored exchange. */
async function askStream(
  { conversationId, question }: AskInput,
  onStage: (stage: AskStage) => void,
  signal: AbortSignal,
): Promise<Exchange> {
  const body = await call(
    api.POST('/conversations/{conversationId}/messages/stream', {
      params: { path: { conversationId } },
      body: { question },
      parseAs: 'stream',
      signal,
    }),
  )
  if (!body) throw new ApiError('backend_error', 0, 'Empty stream')
  try {
    for await (const event of ndjson<AskEvent>(body)) {
      if (event.type === 'stage') onStage(event.stage)
      else if (event.type === 'done') return event.exchange
      else throw toApiError(event.status, event.error)
    }
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError('network_error', 0, 'Stream interrupted')
  }
  throw new ApiError('network_error', 0, 'Stream ended without an answer')
}

/**
 * Asks in an existing conversation; `stage` is the step the server is on while the question is in flight.
 * The stored question and reply are appended to the cached messages. `stop()` hangs up: the server then
 * runs no further steps and saves nothing; `stopped()` tells that failure apart from a real error.
 */
export function useAsk() {
  const queryClient = useQueryClient()
  const [stage, setStage] = useState<AskStage | null>(null)
  const controller = useRef<AbortController | null>(null)
  const mutation = useMutation({
    mutationFn: (input: AskInput) => {
      controller.current = new AbortController()
      return askStream(input, setStage, controller.current.signal)
    },
    onMutate: () => setStage(null),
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
  const stop = () => controller.current?.abort()
  const stopped = () => controller.current?.signal.aborted ?? false
  return { ...mutation, stage, stop, stopped }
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
