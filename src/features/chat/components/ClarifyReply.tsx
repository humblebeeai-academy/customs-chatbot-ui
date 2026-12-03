import { MessageCircleQuestion } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function ClarifyReply({ text }: { text: string }) {
  const { t } = useTranslation()
  return (
    <div className="border-warning/35 bg-warning/5 rounded-xl border p-4">
      <p className="text-warning flex items-center gap-1.5 text-xs font-medium">
        <MessageCircleQuestion aria-hidden className="size-4" />
        {t('chat.status.clarification_needed')}
      </p>
      <p className="mt-2 leading-relaxed">{text}</p>
      <p className="text-muted-foreground mt-2 text-sm">{t('chat.clarifyHint')}</p>
    </div>
  )
}
