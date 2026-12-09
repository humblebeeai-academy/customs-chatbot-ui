import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useNavigate, useParams } from 'react-router'
import { useScrolled } from '@/shared/lib/use-scrolled'
import { cn } from '@/shared/lib/utils'
import { useConversations, useCreateConversation } from '@/features/history'
import { useAsk, useMessages } from './api'
import { ChatThread } from './components/ChatThread'
import { MessageInput } from './components/MessageInput'
import { ScrollToLatest } from './components/ScrollToLatest'
import { SourcePanel, type SourceState } from './components/SourcePanel'
import { Welcome } from './components/Welcome'
import { useDraft } from './use-draft'

export function ChatPage() {
  const { t } = useTranslation()
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { draft, setDraft, markSending, markSettled } = useDraft()
  const messages = useMessages(conversationId)
  const title = useConversations().data?.find((c) => c.id === conversationId)?.title
  const create = useCreateConversation()
  const ask = useAsk()
  const [source, setSource] = useState<SourceState | null>(null)
  const [sourceOpen, setSourceOpen] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  // A mutation outlives the route: show its pending or error state only in the conversation it belongs to.
  const here = ask.variables?.conversationId === conversationId
  const pending = (ask.isPending && here) || create.isPending
  const error = ask.isError && here ? ask.error : create.isError && !conversationId ? create.error : null
  const list = messages.data ?? []
  const empty = !conversationId && !pending && !error

  async function send(question: string) {
    markSending(question)
    const restore = () => setDraft((current) => current || question)
    let id = conversationId
    if (!id) {
      const created = await create.mutateAsync().catch(() => null)
      if (!created) {
        markSettled()
        restore()
        return
      }
      id = created.id
      void navigate(`/c/${id}`)
    }
    ask.mutate(
      { conversationId: id, question },
      {
        onSettled: markSettled,
        onError: () => {
          restore()
          if (!ask.stopped()) return
          ask.reset() // a stop is not an error: no error card, the question is back in the box
          toast(t('chat.stopped'))
        },
      },
    )
  }

  const { scrolled, onScroll } = useScrolled()
  return (
    <div className="relative flex min-h-0 flex-1">
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden
          className={cn(
            'bg-border pointer-events-none absolute inset-x-0 top-0 z-10 h-px transition-opacity',
            scrolled ? 'opacity-100' : 'opacity-0',
          )}
        />
        <title>{title ? `${title} · ${t('app.name')}` : t('app.name')}</title>
        <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto">
          {empty ? (
            <div className="flex h-full items-center justify-center p-6">
              <Welcome onAsk={(q) => void send(q)} />
            </div>
          ) : (
            <ChatThread
              conversationId={conversationId}
              messages={messages}
              pendingQuestion={pending ? (ask.variables?.question ?? null) : undefined}
              stage={here ? ask.stage : null}
              error={error}
              onRetry={() => void send(ask.isError && here ? ask.variables!.question : draft)}
              activeSourceId={sourceOpen ? source?.citation.id : null}
              onOpenSource={(citation, n) => {
                setSource({ citation, n, trigger: document.activeElement as HTMLElement | null })
                setSourceOpen(true)
              }}
            />
          )}
        </div>
        <div className="relative mx-auto w-full max-w-3xl px-4 pb-4">
          {!empty && <ScrollToLatest scroller={scroller} />}
          <MessageInput
            value={draft}
            onChange={setDraft}
            busy={pending}
            onStop={
              ask.isPending && here
                ? () => {
                    setDraft(ask.variables.question) // this page may not be the one that sent it (new chat)
                    ask.stop()
                  }
                : undefined
            }
            placeholder={
              list.at(-1)?.status === 'clarification_needed' ? t('chat.replyPlaceholder') : undefined
            }
            onSubmit={(q) => void send(q)}
          />
          <p className="text-muted-foreground mt-2 text-center text-xs">{t('app.disclaimer')}</p>
        </div>
      </div>
      <SourcePanel source={source} open={sourceOpen} onOpenChange={setSourceOpen} />
    </div>
  )
}
