import { Fragment, type ReactNode } from 'react'

/**
 * "Примите <terms>условия</terms>" + { terms: (s) => <Link>{s}</Link> } -> text with the link in place.
 * Word order stays in the locale string. Stands in for react-i18next Trans, which ships an HTML parser.
 */
export function richText(text: string, tags: Record<string, (chunk: string) => ReactNode>): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(/<(\w+)>(.*?)<\/\1>/g)) {
    const [whole, tag = '', chunk = ''] = m
    out.push(text.slice(last, m.index), <Fragment key={m.index}>{tags[tag]?.(chunk) ?? chunk}</Fragment>)
    last = m.index + whole.length
  }
  out.push(text.slice(last))
  return out
}
