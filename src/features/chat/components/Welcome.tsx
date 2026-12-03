import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function Welcome({ onAsk }: { onAsk: (question: string) => void }) {
  const { t } = useTranslation()
  const examples = t('chat.examples', { returnObjects: true })
  return (
    <div className="mx-auto w-full max-w-2xl px-2">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {t('chat.welcomeTitle')}
        </h1>
        <p className="text-muted-foreground mt-3 text-pretty">{t('chat.welcomeText')}</p>
      </div>
      <h2 className="sr-only">{t('chat.examplesLabel')}</h2>
      <ul className="mt-8 grid gap-2 sm:grid-cols-2">
        {examples.map((q) => (
          <li key={q}>
            <button
              type="button"
              onClick={() => onAsk(q)}
              className="hover:bg-muted focus-visible:ring-ring/50 group flex h-full min-h-11 w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors outline-none focus-visible:ring-3"
            >
              <span className="text-pretty">{q}</span>
              <ArrowUpRight
                aria-hidden
                className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-colors"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
