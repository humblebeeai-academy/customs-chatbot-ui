import { expect, test } from 'vitest'
import { ndjson } from './client'

test('ndjson joins lines split across chunks and skips blank lines', async () => {
  const bytes = new TextEncoder().encode('{"a":1}\n\n{"b":"пу')
  const tail = new TextEncoder().encode('нкт"}\n{"c":3}')
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      c.enqueue(bytes.slice(0, -1))
      c.enqueue(bytes.slice(-1)) // cuts inside a two-byte Cyrillic letter
      c.enqueue(tail)
      c.close()
    },
  })
  const out = []
  for await (const row of ndjson(body)) out.push(row)
  expect(out).toEqual([{ a: 1 }, { b: 'пункт' }, { c: 3 }])
})
