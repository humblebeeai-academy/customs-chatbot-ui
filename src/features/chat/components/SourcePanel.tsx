import { Copy, ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Citation } from '@/shared/api'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/ui/sheet'
import { formatDate } from '@/shared/lib/format-date'
import { citationText } from '../answer'
import { useCopy } from '../use-copy'

/** `trigger` gets focus back when the panel closes, since the panel is opened without a Radix trigger. */
export type SourceState = { citation: Citation; n: number; trigger: HTMLElement | null }

/** Full пункт text beside the chat; a modal sheet so focus is trapped and Escape closes it. Full width on phones. */
export function SourcePanel({
  source,
  open,
  onOpenChange,
}: {
  source: SourceState | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation()
  const copy = useCopy()
  if (!source) return null
  const { citation: c, n } = source
  const repealed = c.act_status === 'repealed'
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        aria-label={t('source.panelLabel')}
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          source.trigger?.focus()
        }}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="gap-2 border-b p-5 pr-12">
          <span className="bg-brand-muted text-brand inline-flex size-6 items-center justify-center rounded text-xs font-semibold tabular-nums">
            {n}
          </span>
          <SheetTitle className="text-base leading-snug text-balance">{c.act_title}</SheetTitle>
          <SheetDescription>{c.path}</SheetDescription>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge
              variant="outline"
              className={repealed ? 'border-warning/40 text-warning' : 'border-success/40 text-success'}
            >
              {t(repealed ? 'source.repealed' : 'source.inForce')}
            </Badge>
            {c.entry_into_force && (
              <Badge variant="outline">{t('source.since', { date: formatDate(c.entry_into_force) })}</Badge>
            )}
          </div>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <p className="text-[0.9375rem] leading-relaxed whitespace-pre-wrap">{c.text}</p>
        </div>
        <SheetFooter className="flex-row flex-wrap border-t p-4">
          <Button asChild>
            <a href={c.source_url} target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden />
              {t('source.openLexUz')}
            </a>
          </Button>
          <Button variant="outline" onClick={() => void copy(citationText(c))}>
            <Copy aria-hidden />
            {t('source.copy')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
