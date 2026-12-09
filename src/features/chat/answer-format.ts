/** Plain answer text shaped for reading: a list after a colon, and amounts in bold. Display only; copy keeps the plain text. */

export type Piece = { text: string; bold: boolean }

// ponytail: units seen in customs answers; a new unit just goes in this list.
const UNIT =
  'долл[а-яё]* США|доллар[а-яё]*|сум[а-яё]*|евро|%|процент[а-яё]*|кг|г|т|л|литр[а-яё]*|мл|штук[а-яё]*|шт\\.?|комплект[а-яё]*|единиц[а-яё]*|' +
  'календарн[а-яё]* (?:месяц[а-яё]*|дн[а-яё]*|д[её]н[а-яё]*)|рабоч[а-яё]* дн[а-яё]*|месяц[а-яё]*|дн[а-яё]*|д[её]н[а-яё]*|час[а-яё]*|лет|год[а-яё]*|' +
  'базов[а-яё]* расч[её]тн[а-яё]* величин[а-яё]*|БРВ|МРЗП'
const AMOUNT = new RegExp(`\\d[\\d\\s]*(?:[.,]\\d+)?\\s?(?:${UNIT})(?![А-Яа-яЁё\\w])`, 'g')

/** "до 2 литров" -> ["до ", **"2 литров"**]. */
export function emphasize(text: string): Piece[] {
  const out: Piece[] = []
  let at = 0
  for (const m of text.matchAll(AMOUNT)) {
    const amount = m[0].trimEnd()
    if (/^\d{4}\s?год/.test(amount)) continue // a year in a date ("1 мая 2025 года"), not an amount
    if (m.index > at) out.push({ text: text.slice(at, m.index), bold: false })
    out.push({ text: amount, bold: true })
    at = m.index + amount.length
  }
  if (at < text.length) out.push({ text: text.slice(at), bold: false })
  return out
}

/** Splits on `sep` outside brackets. */
function splitTop(text: string, sep: string): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '(' || ch === '«') depth++
    else if ((ch === ')' || ch === '»') && depth > 0) depth--
    else if (ch === sep && depth === 0) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map((p) => p.trim()).filter(Boolean)
}

/**
 * "Нормы: авиатранспортом — 1000; ж/д — 500; авто — 300." -> lead "Нормы:" and three items.
 * A list needs one colon-ended lead and 3+ items split by ";" (or 4+ by ","), all in the last sentence of the text.
 */
export function answerBlock(text: string): { lead: string; items: string[] } {
  const colon = text.lastIndexOf(': ')
  if (colon < 0) return { lead: text, items: [] }
  const tail = text.slice(colon + 2).replace(/[.;]\s*$/, '')
  if (/[.!?]\s+[А-ЯЁA-Z]/.test(tail)) return { lead: text, items: [] } // more sentences follow: keep prose
  const semi = splitTop(tail, ';')
  const items = semi.length >= 3 ? semi : splitTop(tail, ',')
  if (items.length < (semi.length >= 3 ? 3 : 4)) return { lead: text, items: [] }
  return { lead: text.slice(0, colon + 1), items }
}
