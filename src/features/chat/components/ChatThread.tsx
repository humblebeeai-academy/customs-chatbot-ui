import type { UseQueryResult } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { isApiError, type AskStage, type Message } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { AskError } from './AskError'
import type { OpenSource } from './CitationMark'
import { MessageItem, UserMessage } from './MessageItem'
import { PendingReply } from './PendingReply'

type Props = {
  conversationId: string | undefined
  messages: UseQueryResult<Message[]>
  /** undefined: nothing pending; null: pending, question not known yet (conversation being created) */
  pendingQuestion: string | null | undefined
  stage: AskStage | null
  error: unknown
  onRetry: () => void
  onOpenSource: OpenSource
  /** id of the citation shown in the source panel, highlighted in its answer's list */
  activeSourceId?: string | null
}

export function ChatThread({
  conversationId,
  messages,
  pendingQuestion,
  stage,
  error,
  onRetry,
  onOpenSource,
  activeSourceId,
}: Props) {
  const { t } = useTranslation()
  const endRef = useRef<HTMLDivElement>(null)
  const list = messages.data ?? []
  const pending = pendingQuestion !== undefined

  /* oxlint-disable react/exhaustive-effect-dependencies -- scroll to the newest message when the list or pending state changes */
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [list.length, pending])
  /* oxlint-enable react/exhaustive-effect-dependencies */

  if (conversationId && messages.isPending && !pending)
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6" aria-busy="true">
        <Skeleton className="ml-auto h-10 w-2/3 rounded-2xl" />
        <Skeleton className="h-24 w-full" />
      </div>
    )

  if (messages.isError)
    return (
      <div className="m-auto max-w-sm p-6 text-center">
        <p className="text-muted-foreground">
          {t(isApiError(messages.error, 'not_found') ? 'notFound.text' : 'history.loadChatFailed')}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          {!isApiError(messages.error, 'not_found') && (
            <Button variant="outline" onClick={() => void messages.refetch()}>
              {t('chat.retry')}
            </Button>
          )}
          <Button asChild>
            <Link to="/">{t('nav.newChat')}</Link>
          </Button>
        </div>
      </div>
    )

  return (
    <div role="log" aria-label={t('nav.history')} className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
      {list.map((m) => (
        <MessageItem
          key={m.id}
          message={m}
          conversationId={conversationId!}
          onOpenSource={onOpenSource}
          activeSourceId={activeSourceId}
        />
      ))}
      {pendingQuestion && <UserMessage text={pendingQuestion} />}
      {pending && <PendingReply stage={stage} />}
      {error !== null && error !== undefined && <AskError error={error} onRetry={onRetry} />}
      <div ref={endRef} />
    </div>
  )
}
