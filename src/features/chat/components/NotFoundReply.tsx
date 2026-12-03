import { SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function NotFoundReply({ text }: { text: string }) {
  const { t } = useTranslation()
  const tips = t('chat.notFoundTips', { returnObjects: true })
  return (
    <div className="bg-muted/50 rounded-xl border border-dashed p-4">
      <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
        <SearchX aria-hidden className="size-4" />
        {t('chat.status.not_found')}
      </p>
      <p className="mt-2 leading-relaxed">{text}</p>
      <p className="mt-3 text-sm font-medium">{t('chat.notFoundTipsTitle')}</p>
      <ul className="text-muted-foreground mt-1 list-disc space-y-0.5 pl-5 text-sm">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </div>
  )
}
