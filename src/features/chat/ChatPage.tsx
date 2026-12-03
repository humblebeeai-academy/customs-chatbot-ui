import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { type AskInput, useAsk, useMessages } from './api'
import { AskError } from './components/AskError'
import { MessageInput } from './components/MessageInput'
import { MessageItem, UserMessage } from './components/MessageItem'
import { PendingReply } from './components/PendingReply'
import { useDraft } from './use-draft'
import { SourcePanel, type SourceState } from './components/SourcePanel'
import { Welcome } from './components/Welcome'

export function ChatPage() {
  const { t } = useTranslation()
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { draft, setDraft, markSending, markSettled } = useDraft()
  const messages = useMessages(conversationId)
  const ask = useAsk((id) => navigate(`/c/${id}`))
  const endRef = useRef<HTMLDivElement>(null)
  const [source, setSource] = useState<SourceState | null>(null)
  const [sourceOpen, setSourceOpen] = useState(false)
  const openSource = (citation: SourceState['citation'], n: number) => {
    setSource({ citation, n })
    setSourceOpen(true)
  }

  const list = messages.data ?? []
  const pending = ask.isPending ? ask.variables : undefined
  const empty = list.length === 0 && !pending && !ask.isError
  const awaitingClarification = list.at(-1)?.status === 'clarification_needed'

  /* oxlint-disable react/exhaustive-effect-dependencies -- scroll to the newest message when the list or pending state changes */
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [list.length, pending])
  /* oxlint-enable react/exhaustive-effect-dependencies */

  function send(input: AskInput) {
    markSending(input.question)
    ask.mutate(input, {
      onSettled: markSettled,
      onError: () => setDraft((current) => current || input.question),
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        {empty ? (
          <div className="flex h-full items-center justify-center p-6">
            <Welcome onAsk={(question) => send({ conversationId, question })} />
          </div>
        ) : (
          <div
            role="log"
            aria-label={t('nav.history')}
            className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6"
          >
            {list.map((m) => (
              <MessageItem
                key={m.id}
                message={m}
                conversationId={conversationId!}
                onOpenSource={openSource}
              />
            ))}
            {pending && <UserMessage text={pending.question} />}
            {pending && <PendingReply />}
            {ask.isError && ask.variables && (
              <AskError error={ask.error} onRetry={() => send(ask.variables)} />
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>
      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        <MessageInput
          value={draft}
          onChange={setDraft}
          busy={ask.isPending}
          placeholder={awaitingClarification ? t('chat.replyPlaceholder') : undefined}
          onSubmit={(question) => send({ conversationId, question })}
        />
        <p className="text-muted-foreground mt-2 text-center text-xs">{t('app.disclaimer')}</p>
      </div>
      <SourcePanel source={source} open={sourceOpen} onOpenChange={setSourceOpen} />
    </div>
  )
}
