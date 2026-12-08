// oxlint-disable react/no-array-index-key -- static law text, blocks and rows never reorder
import type { ReactNode } from 'react'
import { lawBlocks } from '../law-blocks'

/** "**x**" on one line, hugging its text, marks bold; footnote stars ("товары **") stay plain text. */
function inline(text: string): ReactNode[] {
  return text
    .split(/\*\*(\S(?:[^*\n]*\S)?)\*\*/g)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
}

/** A short row's last cell stretches to the table width; a one-cell row is a section title inside the table. */
function Row({ cells, width, head }: { cells: string[]; width: number; head?: boolean }) {
  const Cell = head ? 'th' : 'td'
  const title = cells.length === 1 && width > 1
  return (
    <tr className={head ? undefined : 'border-b last:border-0'}>
      {cells.map((c, k) => (
        <Cell
          key={k}
          scope={head ? 'col' : undefined}
          colSpan={k === cells.length - 1 ? width - cells.length + 1 : undefined}
          className={
            head || title
              ? 'bg-muted/60 px-2.5 py-1.5 text-left align-bottom font-medium'
              : 'px-2.5 py-1.5 align-top'
          }
        >
          {inline(c)}
        </Cell>
      ))}
    </tr>
  )
}

/** Law text with its tables drawn as tables; wide tables scroll sideways instead of breaking the panel. */
export function LawText({ text }: { text: string }) {
  return (
    <div className="space-y-3 text-[0.9375rem] leading-relaxed">
      {lawBlocks(text).map((b, i) => {
        if (b.kind === 'text') {
          return (
            <p key={i} className="whitespace-pre-wrap">
              {inline(b.text)}
            </p>
          )
        }
        const width = Math.max(b.head?.length ?? 0, ...b.rows.map((r) => r.length))
        return (
          <div key={i} className="overflow-x-auto rounded-md border">
            <table className="w-full border-collapse text-sm">
              {b.head && (
                <thead className="border-b">
                  <Row cells={b.head} width={width} head />
                </thead>
              )}
              <tbody>
                {b.rows.map((r, j) => (
                  <Row key={j} cells={r} width={width} />
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}
