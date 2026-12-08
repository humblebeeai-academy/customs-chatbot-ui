import type { Message } from '@/shared/api'
import { answerRuns } from '../answer'
import { answerBlock, emphasize } from '../answer-format'
import { CitationMark, type OpenSource } from './CitationMark'

function Rich({ text }: { text: string }) {
  return emphasize(text).map((p, i) =>
    p.bold ? (
      // oxlint-disable-next-line react/no-array-index-key -- pieces are derived once and never reorder
      <strong key={i} className="font-semibold">
        {p.text}
      </strong>
    ) : (
      p.text
    ),
  )
}

/** Answer text with numbered marks: one paragraph per cited run. Rendered as React text only, never as HTML. */
export function AnswerBody({ message, onOpenSource }: { message: Message; onOpenSource: OpenSource }) {
  return (
    <div className="space-y-3 leading-relaxed text-pretty">
      {answerRuns(message).map((run, i) => {
        const { lead, items } = answerBlock(run.text)
        const marks = run.marks.map((n) => (
          <CitationMark key={n} n={n} citation={message.citations[n - 1]!} onOpen={onOpenSource} />
        ))
        return (
          // oxlint-disable-next-line react/no-array-index-key -- runs are derived once and never reorder
          <div key={i}>
            <p>
              <Rich text={lead} />
              {items.length === 0 && marks}
            </p>
            {items.length > 0 && (
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {items.map((item, j) => (
                  // oxlint-disable-next-line react/no-array-index-key -- items are derived once and never reorder
                  <li key={j}>
                    <Rich text={item} />
                    {j === items.length - 1 && marks}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}
