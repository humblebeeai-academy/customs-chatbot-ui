import { Copy, ExternalLink, Maximize2, Minimize2, X } from 'lucide-react'
import { type ElementType, type ReactNode, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Citation } from '@/shared/api'
import { useMediaQuery } from '@/shared/lib/use-media-query'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/shared/ui/sheet'
import { formatDate } from '@/shared/lib/format-date'
import { citationText } from '../answer'
import { lawBlocks } from '../law-blocks'
import { lawPath } from '../law-path'
import { usePanelWidth } from '../use-panel-width'
import { useCopy } from '../use-copy'
import { LawText } from './LawText'

/** `trigger` gets focus back when the panel closes, since the panel is opened without a Radix trigger. */
export type SourceState = { citation: Citation; n: number; trigger: HTMLElement | null }

/** Wide screens: a column beside the chat (like ChatGPT/Perplexity), so the answer stays readable. */
export const SIDE_PANEL_QUERY = '(min-width: 64rem)'

type Props = { source: SourceState | null; open: boolean; onOpenChange: (open: boolean) => void }

/** Full пункт text: a side column on wide screens, a full-width modal sheet on narrow ones. */
export function SourcePanel({ source, open, onOpenChange }: Props) {
  const { t } = useTranslation()
  const wide = useMediaQuery(SIDE_PANEL_QUERY)
  if (!source) return null
  if (wide) return open ? <SourceAside source={source} onClose={() => onOpenChange(false)} /> : null
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        aria-label={t('source.panelLabel')}
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          source.trigger?.focus()
        }}
        className="gap-0 p-0 data-[side=right]:w-full"
      >
        <SourceDetail source={source} Title={SheetTitle} Description={SheetDescription} />
      </SheetContent>
    </Sheet>
  )
}

/** Non-modal: no overlay, no focus trap; resizable, or expanded over the chat. Escape collapses, then closes; ✕ closes and focus goes back to the source that opened it. */
function SourceAside({ source, onClose }: { source: SourceState; onClose: () => void }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const [expanded, setExpanded] = useState(false)
  const hasTable = lawBlocks(source.citation.text).some((b) => b.kind === 'table')
  const size = usePanelWidth(hasTable)
  const close = () => {
    onClose()
    source.trigger?.focus()
  }
  /* oxlint-disable react/exhaustive-effect-dependencies -- focus the panel each time it shows a new source */
  useEffect(() => {
    ref.current?.focus()
  }, [source])
  /* oxlint-enable react/exhaustive-effect-dependencies */
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape closes the non-modal panel
    <aside
      ref={ref}
      tabIndex={-1}
      aria-label={t('source.panelLabel')}
      onKeyDown={(e) => e.key === 'Escape' && (expanded ? setExpanded(false) : close())}
      style={expanded ? undefined : { width: size.width }}
      className={
        expanded
          ? 'bg-background absolute inset-0 z-10 flex flex-col outline-none'
          : 'bg-background relative flex shrink-0 flex-col border-l outline-none'
      }
    >
      {/* oxlint-disable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/prefer-tag-over-role -- WAI-ARIA window splitter: a focusable separator, which an hr cannot be */}
      {!expanded && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={t('source.resize')}
          aria-valuenow={size.width}
          aria-valuemin={size.min}
          tabIndex={0}
          onPointerDown={size.onPointerDown}
          onKeyDown={size.onKeyDown}
          className="hover:bg-brand/40 focus-visible:bg-brand/60 absolute inset-y-0 -left-1 z-10 w-2 cursor-col-resize touch-none outline-none"
        />
      )}
      {/* oxlint-enable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/prefer-tag-over-role */}
      <div className="absolute top-4 right-4 flex gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setExpanded((v) => !v)}
          aria-label={t(expanded ? 'source.collapse' : 'source.expand')}
          className="text-muted-foreground"
        >
          {expanded ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={close}
          aria-label={t('source.close')}
          className="text-muted-foreground"
        >
          <X aria-hidden />
        </Button>
      </div>
      <SourceDetail source={source} Title="h2" Description="p" />
    </aside>
  )
}

type Tag = ElementType<{ className?: string; children?: ReactNode }>

function SourceDetail({ source, Title, Description }: { source: SourceState; Title: Tag; Description: Tag }) {
  const { t } = useTranslation()
  const copy = useCopy()
  const { citation: c, n } = source
  const repealed = c.act_status === 'repealed'
  const p = lawPath(c)
  return (
    <>
      <div className="flex flex-col gap-2 border-b p-5 pr-20">
        <span className="bg-brand-muted text-brand inline-flex size-6 items-center justify-center rounded text-xs font-semibold tabular-nums">
          {n}
        </span>
        {p.kind && <p className="text-muted-foreground text-xs">{p.kind}</p>}
        <Title className="text-base leading-snug font-semibold text-balance">{p.title}</Title>
        <Description className="text-muted-foreground border-l-2 pl-3 text-sm">
          {p.levels.map((l) => (
            <span
              key={l.full}
              title={l.full}
              className="last:text-foreground block truncate last:font-medium"
            >
              {l.short}
            </span>
          ))}
        </Description>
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
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <LawText text={c.text} />
      </div>
      <div className="flex flex-wrap gap-2 border-t p-4">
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
      </div>
    </>
  )
}
