import { expect, test } from 'vitest'
import { groupByDay } from './groups'

const local = (d: number, h = 12) => new Date(2026, 11, d, h).toISOString()
const at = (iso: string) => ({ id: iso, title: iso, updated_at: iso })

test('groups a newest-first list by local calendar day', () => {
  const now = new Date(2026, 11, 4, 9, 0)
  const groups = groupByDay(
    [at(local(4, 1)), at(local(3, 23)), at(local(1)), at(new Date(2026, 10, 20).toISOString())],
    now,
  )
  expect(groups.map((g) => [g.key, g.items.length])).toEqual([
    ['today', 1],
    ['yesterday', 1],
    ['week', 1],
    ['older', 1],
  ])
})
