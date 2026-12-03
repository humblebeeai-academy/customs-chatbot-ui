import { useTranslation } from 'react-i18next'
import { useProgressStep } from '../use-progress-step'

export function PendingReply() {
  const { t } = useTranslation()
  const step = useProgressStep()
  return (
    <output className="text-muted-foreground flex items-center gap-3 text-sm">
      <span className="relative flex size-2.5" aria-hidden>
        <span className="bg-brand/60 absolute inline-flex size-full animate-ping rounded-full" />
        <span className="bg-brand relative inline-flex size-2.5 rounded-full" />
      </span>
      <span>{t(`chat.progress.${step}`)}…</span>
    </output>
  )
}
