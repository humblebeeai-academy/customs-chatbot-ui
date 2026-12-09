import { Copy, ExternalLink, Maximize2, Minimize2, X } from 'lucide-react'
import { type CSSProperties, type ElementType, type ReactNode, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Citation } from '@/shared/api'
import { useMediaQuery } from '@/shared/lib/use-media-query'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/shared/ui/sheet'
import { formatDate } from '@/shared/lib/format-date'
import { useScrolled } from '@/shared/lib/use-scrolled'
import { cn } from '@/shared/lib/utils'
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
  // stays mounted while the close animation runs
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)
  if (!source) return null
  if (wide)
    return shown ? (
      <SourceAside
        source={source}
        open={open}
        onClose={() => onOpenChange(false)}
        onGone={() => setShown(false)}
      />
    ) : null
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        aria-label={t('source.panelLabel')}
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          source.trigger?.focus()
        }}
        showCloseButton={false}
        className="gap-0 p-0 data-[side=right]:w-full"
      >
        <SourceDetail
          source={source}
          Title={SheetTitle}
          Description={SheetDescription}
          actions={
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('source.close')}
                className="text-muted-foreground"
              >
                <X aria-hidden />
              </Button>
            </SheetClose>
          }
        />
      </SheetContent>
    </Sheet>
  )
}

type AsideProps = { source: SourceState; open: boolean; onClose: () => void; onGone: () => void }

/** Non-modal: no overlay, no focus trap; resizable, or expanded over the chat. Slides open by growing its width, so the chat eases aside.
 * Escape collapses, then closes; ✕ closes and focus goes back to the source that opened it. */
function SourceAside({ source, open, onClose, onGone }: AsideProps) {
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
      onAnimationEnd={(e) => e.target === e.currentTarget && !open && onGone()}
      style={expanded ? undefined : ({ width: size.width, '--panel-w': `${size.width}px` } as CSSProperties)}
      className={cn(
        'bg-background flex flex-col overflow-hidden outline-none motion-reduce:[animation-duration:1ms]',
        expanded
          ? 'animate-in fade-in slide-in-from-right-8 absolute inset-0 z-10 duration-200'
          : 'relative shrink-0 border-l',
        !expanded &&
          (open ? 'animate-[panel-in_200ms_ease-out]' : 'animate-[panel-out_180ms_ease-in_forwards]'),
      )}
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
          onDoubleClick={size.reset}
          title={t('source.resizeHint')}
          className="group hover:bg-brand/30 focus-visible:bg-brand/50 absolute inset-y-0 left-0 z-20 w-2 cursor-col-resize touch-none outline-none"
        >
          <span className="bg-border group-hover:bg-brand absolute top-1/2 left-0.5 h-10 w-1 -translate-y-1/2 rounded-full transition-colors" />
        </div>
      )}
      {/* oxlint-enable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/prefer-tag-over-role */}
      <SourceDetail
        source={source}
        Title="h2"
        Description="p"
        width={expanded ? undefined : size.width}
        actions={
          <>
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
          </>
        }
      />
    </aside>
  )
}

type Tag = ElementType<{ className?: string; children?: ReactNode }>

type DetailProps = { source: SourceState; Title: Tag; Description: Tag; actions?: ReactNode; width?: number }

/** One scroll for the whole пункт: only the slim bar (number, actions) and the bottom buttons stay put. `width` pins the content while the panel animates. */
function SourceDetail({ source, Title, Description, actions, width }: DetailProps) {
  const { t } = useTranslation()
  const copy = useCopy()
  const { scrolled, onScroll } = useScrolled()
  const { citation: c, n } = source
  const repealed = c.act_status === 'repealed'
  const p = lawPath(c)
  return (
    <div className="flex min-h-0 flex-1 flex-col" style={width ? { width, minWidth: width } : undefined}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" onScroll={onScroll}>
        <div
          className={cn(
            'bg-background/90 supports-[backdrop-filter]:bg-background/75 sticky top-0 z-10 flex items-center justify-between gap-2 border-b py-3 pr-14 pl-5 backdrop-blur transition-colors [&:has(button)]:pr-3',
            scrolled ? 'border-border' : 'border-transparent',
          )}
        >
          <span className="bg-brand-muted text-brand inline-flex size-6 items-center justify-center rounded text-xs font-semibold tabular-nums">
            {n}
          </span>
          {actions && <div className="flex gap-1">{actions}</div>}
        </div>
        <div className="flex flex-col gap-2 border-b px-5 pb-5">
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
        <div className="p-5">
          <LawText text={c.text} />
        </div>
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
    </div>
  )
}
