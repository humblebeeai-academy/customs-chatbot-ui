import { expect, test } from 'vitest'
import html from '../index.html?raw'
import vercel from '../vercel.json'

const sha256 = async (text: string) =>
  btoa(
    String.fromCharCode(
      ...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))),
    ),
  )

test('the CSP allows exactly the inline theme script in index.html', async () => {
  const csp = vercel.headers[0]!.headers.find((h) => h.key === 'Content-Security-Policy')!.value
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!)
  for (const hash of await Promise.all(scripts.map(sha256)))
    expect(csp, 'index.html inline script changed: update its sha256 in vercel.json').toContain(
      `'sha256-${hash}'`,
    )
})
