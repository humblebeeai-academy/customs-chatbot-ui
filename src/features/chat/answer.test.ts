import { describe, expect, test } from 'vitest'
import { citations } from '@/mocks/citations'
import { formatDate } from '@/shared/lib/format-date'
import { answerRuns, answerText } from './answer'

const a = citations['lex-2876352/main/st-26']
const b = citations['lex-2876352/main/st-300']

describe('answerRuns', () => {
  test('joins neighbours with the same citations and numbers marks by first-cited order', () => {
    const runs = answerRuns({
      citations: [a, b],
      sentences: [
        { text: 'Один.', citation_ids: [a.id] },
        { text: 'Два.', citation_ids: [a.id] },
        { text: 'Три.', citation_ids: [b.id, a.id] },
        { text: 'Четыре.', citation_ids: [a.id] },
      ],
    })
    expect(runs).toEqual([
      { text: 'Один. Два.', marks: [1] },
      { text: 'Три.', marks: [1, 2] },
      { text: 'Четыре.', marks: [1] },
    ])
  })

  test('drops ids that are not in citations', () => {
    expect(
      answerRuns({ citations: [a], sentences: [{ text: 'X.', citation_ids: ['unknown', a.id] }] }),
    ).toEqual([{ text: 'X.', marks: [1] }])
  })
})

test('formatDate keeps the calendar day in any time zone', () => {
  expect(formatDate('2016-04-22')).toBe('22.04.2016')
})

test('answerText lists sources after the marked text', () => {
  const text = answerText({ text: '', citations: [a], sentences: [{ text: 'Один.', citation_ids: [a.id] }] })
  expect(text).toBe(`Один. [1]\n[1] ${a.act_title}, ${a.path}. ${a.source_url}`)
})
