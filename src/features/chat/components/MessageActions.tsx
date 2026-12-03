import { Copy, ThumbsDown, ThumbsUp } from 'lucide-react'
import { type Ref, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Message } from '@/shared/api'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { answerText } from '../answer'
import { useFeedback } from '../api'
import { useCopy } from '../use-copy'
import { FeedbackDialog } from './FeedbackDialog'

function IconAction({
  label,
  pressed,
  onClick,
  children,
  ref,
}: {
  ref?: Ref<HTMLButtonElement>
  label: string
  pressed?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          ref={ref}
          aria-label={label}
          aria-pressed={pressed}
          onClick={onClick}
          className={cn('text-muted-foreground', pressed && 'text-brand bg-brand-muted')}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/** Copy and thumbs under an assistant message. Thumbs down asks for an optional comment first. */
export function MessageActions({ message, conversationId }: { message: Message; conversationId: string }) {
  const { t } = useTranslation()
  const copy = useCopy()
  const feedback = useFeedback(conversationId)
  const [commentOpen, setCommentOpen] = useState(false)
  const downRef = useRef<HTMLButtonElement>(null)
  const rate = (rating: 'up' | 'down', comment?: string) =>
    feedback.mutate({ messageId: message.id, rating, comment })

  return (
    <div className="-ml-2 flex items-center gap-0.5">
      <IconAction label={t('chat.copyAnswer')} onClick={() => void copy(answerText(message))}>
        <Copy aria-hidden />
      </IconAction>
      <IconAction
        label={t('chat.feedback.up')}
        pressed={message.feedback === 'up'}
        onClick={() => rate('up')}
      >
        <ThumbsUp aria-hidden />
      </IconAction>
      <IconAction
        ref={downRef}
        label={t('chat.feedback.down')}
        pressed={message.feedback === 'down'}
        onClick={() => setCommentOpen(true)}
      >
        <ThumbsDown aria-hidden />
      </IconAction>
      <FeedbackDialog
        returnFocus={downRef}
        open={commentOpen}
        onOpenChange={setCommentOpen}
        onSubmit={(comment) => {
          setCommentOpen(false)
          rate('down', comment)
        }}
      />
    </div>
  )
}
