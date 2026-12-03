import { ArrowUp } from 'lucide-react'
import { type FormEvent, type KeyboardEvent, useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

export const MAX_QUESTION = 2000
const WARN_FROM = MAX_QUESTION - 200
const MAX_HEIGHT_PX = 240

type Props = {
  value: string
  onChange: (value: string) => void
  onSubmit: (question: string) => void
  busy: boolean
  placeholder?: string
}

export function MessageInput({ value, onChange, onSubmit, busy, placeholder }: Props) {
  const { t } = useTranslation()
  const ref = useRef<HTMLTextAreaElement>(null)
  const question = value.trim()
  const tooLong = value.length > MAX_QUESTION
  const canSend = !busy && question.length > 0 && !tooLong

  /* oxlint-disable react/exhaustive-effect-dependencies -- resize must rerun whenever the text changes */
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT_PX)}px`
  }, [value])
  /* oxlint-enable react/exhaustive-effect-dependencies */

  function submit(event?: FormEvent) {
    event?.preventDefault()
    if (canSend) onSubmit(question)
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    submit()
  }

  return (
    <form
      onSubmit={submit}
      className="bg-card focus-within:ring-ring/40 rounded-2xl border shadow-xs focus-within:ring-2"
    >
      <label htmlFor="question" className="sr-only">
        {t('chat.inputLabel')}
      </label>
      <textarea
        id="question"
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder ?? t('chat.placeholder')}
        aria-describedby="question-hint"
        aria-invalid={tooLong || undefined}
        className="placeholder:text-muted-foreground block max-h-60 w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-[15px] leading-relaxed outline-none"
      />
      <div className="flex items-center justify-between gap-3 px-3 pb-2.5">
        <p id="question-hint" className={cn('text-muted-foreground text-xs', tooLong && 'text-destructive')}>
          {tooLong ? (
            t('chat.tooLong', { max: MAX_QUESTION })
          ) : value.length >= WARN_FROM ? (
            t('chat.charsLeft', { count: MAX_QUESTION - value.length })
          ) : (
            <span className="hidden sm:inline">{t('chat.hint')}</span>
          )}
        </p>
        <Button
          type="submit"
          size="icon"
          className="rounded-full"
          disabled={!canSend}
          aria-label={busy ? t('chat.sending') : t('chat.send')}
        >
          <ArrowUp aria-hidden />
        </Button>
      </div>
    </form>
  )
}
