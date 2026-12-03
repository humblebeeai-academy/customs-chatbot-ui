import { Fragment } from 'react'
import type { Message } from '@/shared/api'
import { answerRuns } from '../answer'
import { CitationMark, type OpenSource } from './CitationMark'

/** Answer text with numbered marks. Rendered as React text only, never as HTML. */
export function AnswerBody({ message, onOpenSource }: { message: Message; onOpenSource: OpenSource }) {
  return (
    <p className="leading-relaxed text-pretty">
      {answerRuns(message).map((run, i) => (
        // oxlint-disable-next-line react/no-array-index-key -- runs are derived once and never reorder
        <Fragment key={i}>
          {i > 0 && ' '}
          {run.text}
          {run.marks.map((n) => (
            <CitationMark key={n} n={n} citation={message.citations[n - 1]!} onOpen={onOpenSource} />
          ))}
        </Fragment>
      ))}
    </p>
  )
}
