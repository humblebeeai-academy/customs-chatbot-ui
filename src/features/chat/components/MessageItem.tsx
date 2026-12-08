import { useTranslation } from 'react-i18next'
import type { Message } from '@/shared/api'
import { AnswerBody } from './AnswerBody'
import type { OpenSource } from './CitationMark'
import { ClarifyReply } from './ClarifyReply'
import { MessageActions } from './MessageActions'
import { NotFoundReply } from './NotFoundReply'
import { SourceList } from './SourceList'

export function UserMessage({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p className="bg-muted max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 whitespace-pre-wrap">{text}</p>
    </div>
  )
}

type Props = {
  message: Message
  conversationId: string
  onOpenSource: OpenSource
  activeSourceId?: string | null
}

export function MessageItem({ message, conversationId, onOpenSource, activeSourceId }: Props) {
  const { t } = useTranslation()
  if (message.role === 'user') return <UserMessage text={message.text} />
  return (
    <article className="space-y-3">
      {message.status === 'clarification_needed' ? (
        <ClarifyReply text={message.text} />
      ) : message.status === 'not_found' ? (
        <NotFoundReply text={message.text} />
      ) : (
        <>
          <p className="text-brand text-xs font-medium">{t('chat.status.answered')}</p>
          <AnswerBody message={message} onOpenSource={onOpenSource} />
          {message.citations.length > 0 && (
            <SourceList citations={message.citations} onOpen={onOpenSource} activeId={activeSourceId} />
          )}
        </>
      )}
      <MessageActions message={message} conversationId={conversationId} />
    </article>
  )
}
