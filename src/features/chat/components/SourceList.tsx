import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { Citation } from '@/shared/api'
import { lawPath, shortPath } from '../law-path'
import type { OpenSource } from './CitationMark'

type Props = { citations: Citation[]; onOpen: OpenSource; activeId?: string | null }

export function SourceList({ citations, onOpen, activeId }: Props) {
  const { t } = useTranslation()
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="text-muted-foreground mb-2 text-xs font-medium">
        {t('chat.sources')}
      </h3>
      <ol className="grid gap-2 sm:grid-cols-2">
        {citations.map((c, i) => {
          const p = lawPath(c)
          // a path with no parent ("п. 1") says little alone: lead with the act's name instead
          const bare = p.levels.length < 2
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onOpen(c, i + 1)}
                aria-current={c.id === activeId ? 'true' : undefined}
                className="hover:bg-muted focus-visible:ring-ring/50 aria-[current]:border-brand/50 aria-[current]:bg-brand-muted/50 flex min-h-11 w-full items-start gap-2.5 rounded-lg border p-2.5 text-left text-sm transition-colors outline-none focus-visible:ring-2"
              >
                <span className="bg-brand-muted text-brand mt-px inline-flex size-5 shrink-0 items-center justify-center rounded text-xs font-semibold tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium">{bare ? p.title : shortPath(p.levels)}</span>
                  <span className="text-muted-foreground line-clamp-1 text-xs">
                    {c.act_status === 'repealed' && (
                      <span className="text-warning">{t('source.repealed')} · </span>
                    )}
                    {bare ? shortPath(p.levels) : p.title}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
