import type { Citation } from '@/shared/api'

/** One step of a пункт's path: `short` for display, `full` for the hover title. */
export type PathLevel = { short: string; full: string }

/** `kind` "Постановление Кабинета Министров Республики Узбекистан", `title` the act's Russian name, `levels` from annex down to the пункт. */
export type LawPath = { kind: string | null; title: string; levels: PathLevel[] }

const CAPS_RUN = /[А-ЯЁ]{2,}(?:[\s,.-]+[А-ЯЁ]{2,})*/g
// ponytail: proper names restored after lowering an ALL CAPS run; add a name here when a new one shows up lowercased.
const PROPER: [RegExp, string][] = [
  [/республик(\S*) узбекистан/g, 'Республик$1 Узбекистан'],
  [/узбекистан/g, 'Узбекистан'],
  [/кабинет(\S*) министров/g, 'Кабинет$1 Министров'],
  [/президент/g, 'Президент'],
  [/олий мажлис/g, 'Олий Мажлис'],
]
const HEAD =
  /^((?:Постановление|Указ|Распоряжение|Приказ|Решение|Закон)\s.*?Республики Узбекистан)(?:\s+(.+))?$/i
const ACT_NAME = /^(«|О\s|Об\s|Относительно\s)/i
const ANNEX = /^Приложение\s*(?:№\s*)?(\d+)?\s+к\s/i
const NUMBERED = /^(.{1,20}?\d[^\s.]*)\.\s/ // "Глава 3. Вывоз ..." -> "Глава 3"

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** Letters only, lowercased, first 40: a path level that repeats the act title (often cut or in caps) matches it. */
const gist = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^а-яёa-z0-9]/g, '')
    .slice(0, 40)

/** "ПОЛОЖЕНИЕ о порядке" -> "Положение о порядке"; short caps words (ТН ВЭД) and mixed-case text stay as they are. */
export function tidyCase(text: string): string {
  let lowered = false
  const out = text.replace(CAPS_RUN, (run) => {
    if (!/[А-ЯЁ]{5}/.test(run)) return run
    lowered = true
    return PROPER.reduce((s, [re, to]) => s.replace(re, to), run.toLowerCase())
  })
  return lowered ? out.replace(/(^|\.\s+)([а-яё])/g, (_, p: string, c: string) => p + c.toUpperCase()) : out
}

function level(raw: string): PathLevel {
  // "3-ГЛАВА" / "2-ПРИЛОЖЕНИЕ" / "1-§" -> "ГЛАВА 3" ...
  const full = tidyCase(raw.replace(/^(\d+)-(ГЛАВА|ПРИЛОЖЕНИЕ|§)/i, (_, n: string, w: string) => `${w} ${n}`))
  const annex = ANNEX.exec(full)
  if (!annex) return { short: full, full }
  return { short: annex[1] ? `Приложение № ${annex[1]}` : 'Приложение', full }
}

/** Splits "Постановление ... > ПРИЛОЖЕНИЕ № 3 к ... > ... > п. 11" for display. The path already has the act title cut off by the API. */
export function lawPath(c: Pick<Citation, 'act_title' | 'path'>): LawPath {
  const levels = c.path.split(' > ').filter(Boolean).map(level)
  const head = HEAD.exec(levels[0]?.full ?? '')
  if (!head) return { kind: null, title: c.act_title, levels }
  const [, kind = '', rest] = head
  const named = rest !== undefined && ACT_NAME.test(rest)
  const title = named ? capitalize(rest.replace(/^«(.*)»$/, '$1')) : c.act_title
  const tail = levels.slice(1)
  const all = rest && !named ? [{ short: rest, full: rest }, ...tail] : tail
  return { kind, title, levels: all.filter((l) => gist(l.full) !== gist(title)) }
}

/** The last two levels, the parent cut to its number: "Глава 3 › п. 5". */
export function shortPath(levels: PathLevel[]): string {
  const last = levels.at(-1)?.short ?? ''
  const parent = levels.at(-2)?.short
  if (!parent) return last
  return `${NUMBERED.exec(parent)?.[1] ?? parent} › ${last}`
}
