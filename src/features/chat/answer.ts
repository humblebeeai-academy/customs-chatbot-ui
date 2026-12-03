import type { Citation, Message } from '@/shared/api'

export type AnswerRun = { text: string; marks: number[] }

/**
 * Joins neighbouring sentences that cite the same пункты into one run, so the
 * marks [1] [2] appear once after the run instead of after every sentence.
 * Mark numbers are 1-based positions in message.citations (first-cited order).
 */
export function answerRuns(message: Pick<Message, 'sentences' | 'citations'>): AnswerRun[] {
  const number = new Map(message.citations.map((c, i) => [c.id, i + 1]))
  const runs: AnswerRun[] = []
  for (const sentence of message.sentences) {
    // ponytail: ids missing from citations are dropped; the backend contract test forbids them.
    const marks = [...new Set(sentence.citation_ids.flatMap((id) => number.get(id) ?? []))].toSorted(
      (a, b) => a - b,
    )
    const last = runs.at(-1)
    if (last && last.marks.join() === marks.join()) last.text += ` ${sentence.text}`
    else runs.push({ text: sentence.text, marks })
  }
  return runs
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC' })

/** "2016-04-22" -> "22.04.2016"; the date has no time zone, so format it as UTC. */
export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate))
}

/** Plain-text quote of a пункт for pasting into a document. */
export function citationText(c: Citation): string {
  return [c.act_title, c.path, c.text, c.source_url].join('\n\n')
}

/** Plain-text answer with numbered sources, for pasting into a document. */
export function answerText(message: Pick<Message, 'text' | 'sentences' | 'citations'>): string {
  if (message.citations.length === 0) return message.text
  const body = answerRuns(message)
    .map((r) => `${r.text} ${r.marks.map((n) => `[${n}]`).join('')}`.trim())
    .join(' ')
  const sources = message.citations.map((c, i) => `[${i + 1}] ${c.act_title}, ${c.path}. ${c.source_url}`)
  return [body, ...sources].join('\n')
}

/** Last part of "Глава > Статья > пункт", the most specific label. */
export function shortPath(path: string): string {
  return path.split(' > ').at(-1) ?? path
}
