import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { Citation } from '@/shared/api'
import { shortPath } from '../answer'
import type { OpenSource } from './CitationMark'

export function SourceList({ citations, onOpen }: { citations: Citation[]; onOpen: OpenSource }) {
  const { t } = useTranslation()
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="text-muted-foreground mb-2 text-xs font-medium">
        {t('chat.sources')}
      </h3>
      <ol className="grid gap-2 sm:grid-cols-2">
        {citations.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onOpen(c, i + 1)}
              className="hover:bg-muted focus-visible:ring-ring/50 flex min-h-11 w-full items-start gap-2.5 rounded-lg border p-2.5 text-left text-sm transition-colors outline-none focus-visible:ring-3"
            >
              <span className="bg-brand-muted text-brand mt-px inline-flex size-5 shrink-0 items-center justify-center rounded text-xs font-semibold tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="line-clamp-1 font-medium">{shortPath(c.path)}</span>
                <span className="text-muted-foreground line-clamp-1 text-xs">
                  {c.act_status === 'repealed' && (
                    <span className="text-warning">{t('source.repealed')} · </span>
                  )}
                  {c.act_title}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
