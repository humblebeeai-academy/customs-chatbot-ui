import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Citation } from '@/shared/api'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { shortPath } from '../answer'

export type OpenSource = (citation: Citation, n: number) => void

export function CitationMark({ citation, n, onOpen }: { citation: Citation; n: number; onOpen: OpenSource }) {
  const { t } = useTranslation()
  const [tip, setTip] = useState(false)
  return (
    <Tooltip open={tip} onOpenChange={setTip}>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => {
            setTip(false)
            onOpen(citation, n)
          }}
          aria-label={t('chat.sourceMark', {
            n,
            title: `${citation.act_title}, ${shortPath(citation.path)}`,
          })}
          className="bg-brand-muted text-brand hover:bg-brand hover:text-brand-foreground focus-visible:ring-ring/50 ml-1 inline-flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded px-1 align-[0.12em] text-[0.7rem] leading-none font-semibold tabular-nums transition-colors outline-none focus-visible:ring-3"
        >
          {n}
        </button>
      </TooltipTrigger>
      {/* Unmounted at once on close: a tooltip still fading out would take the first Escape meant for the source panel. */}
      {tip && (
        <TooltipContent side="top" className="max-w-xs">
          <p className="font-medium">{shortPath(citation.path)}</p>
          <p className="line-clamp-2 opacity-80">{citation.act_title}</p>
        </TooltipContent>
      )}
    </Tooltip>
  )
}
