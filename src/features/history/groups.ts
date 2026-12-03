import type { Conversation } from '@/shared/api'

export type GroupKey = 'today' | 'yesterday' | 'week' | 'older'
export type Group = { key: GroupKey; items: Conversation[] }

const DAY_MS = 86_400_000

/** Splits a newest-first list into today, yesterday, last 7 days and older, by the user's local calendar day. */
export function groupByDay(list: Conversation[], now = new Date()): Group[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const keyOf = (iso: string): GroupKey => {
    const t = new Date(iso).getTime()
    if (t >= startOfToday) return 'today'
    if (t >= startOfToday - DAY_MS) return 'yesterday'
    if (t >= startOfToday - 6 * DAY_MS) return 'week'
    return 'older'
  }
  const groups: Group[] = []
  for (const c of list) {
    const key = keyOf(c.updated_at)
    const last = groups.at(-1)
    if (last?.key === key) last.items.push(c)
    else groups.push({ key, items: [c] })
  }
  return groups
}
