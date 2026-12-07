export type Block =
  { kind: 'text'; text: string } | { kind: 'table'; head: string[] | null; rows: string[][] }

const isRow = (line: string) => line.trimStart().startsWith('|')
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim())
const isRule = (row: string[]) => row.every((c) => /^:?-{3,}:?$/.test(c))

/** Splits пункт text into plain text and Markdown tables (lines starting with "|"), as the corpus stores them. */
export function lawBlocks(text: string): Block[] {
  const blocks: Block[] = []
  const lines = text.split('\n')
  for (let i = 0; i < lines.length;) {
    const start = i
    if (isRow(lines[i]!)) {
      while (i < lines.length && isRow(lines[i]!)) i++
      const rows = lines.slice(start, i).map(cells)
      const ruleAt = rows.findIndex(isRule)
      const head = ruleAt === 1 ? rows[0]! : null
      blocks.push({ kind: 'table', head, rows: rows.filter((r, n) => !isRule(r) && !(head && n === 0)) })
    } else {
      while (i < lines.length && !isRow(lines[i]!)) i++
      const chunk = lines.slice(start, i).join('\n').trim()
      if (chunk) blocks.push({ kind: 'text', text: chunk })
    }
  }
  return blocks
}
