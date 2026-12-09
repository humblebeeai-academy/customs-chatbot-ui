import { expect, test } from 'vitest'
import { sealedFetch } from './seal'

const b64 = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const unb64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
const enc = new TextEncoder()

/** A stand-in for the server side (app/api/seal.py): opens the request, answers sealed. */
async function setup(reply: (body: string, key: CryptoKey, aad: BufferSource) => Promise<Response>) {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['encrypt', 'decrypt'],
  )
  const seen: string[] = []
  const server = async (request: Request) => {
    const raw = await crypto.subtle.decrypt(
      { name: 'RSA-OAEP' },
      pair.privateKey,
      unb64(request.headers.get('X-Seal-Key')!),
    )
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
    const route = `${request.method} ${new URL(request.url).pathname}`
    const wire = await request.text()
    seen.push(wire)
    let body = ''
    if (wire) {
      const t = unb64(wire)
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: t.slice(0, 12), additionalData: enc.encode(route) },
        key,
        t.slice(12),
      )
      body = new TextDecoder().decode(plain)
    }
    return reply(body, key, enc.encode(`${route} response`))
  }
  const fetchSealed = sealedFetch(
    b64(await crypto.subtle.exportKey('spki', pair.publicKey)),
    server as typeof fetch,
  )
  return { fetchSealed, seen }
}

async function sealLine(key: CryptoKey, text: string, aad: BufferSource) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, enc.encode(text))
  return b64(new Uint8Array([...iv, ...new Uint8Array(ct)]).buffer)
}

test('the key never crosses the wire in clear, and the reply opens', async () => {
  const { fetchSealed, seen } = await setup(
    async (body, key, aad) =>
      new Response(await sealLine(key, body.replace('sk-or', 'echo'), aad), { headers: { 'X-Sealed': '1' } }),
  )
  const r = await fetchSealed(
    new Request('https://x/api/v1/openrouter/key', { method: 'PUT', body: '{"key":"sk-or-secret"}' }),
  )
  expect(seen[0]).not.toContain('sk-or')
  expect(await r.text()).toBe('{"key":"echo-secret"}')
})

test('an NDJSON stream opens line by line, even split mid-line', async () => {
  const { fetchSealed } = await setup(async (_, key, aad) => {
    const wire =
      (await Promise.all(['{"n":1}', '{"n":2}'].map((l) => sealLine(key, l, aad)))).join('\n') + '\n'
    const parts = [wire.slice(0, 10), wire.slice(10)]
    const body = new ReadableStream({
      start: (c) => (parts.forEach((p) => c.enqueue(enc.encode(p))), c.close()),
    })
    return new Response(body, { headers: { 'X-Sealed': '1', 'Content-Type': 'application/x-ndjson' } })
  })
  const r = await fetchSealed(new Request('https://x/api/v1/stream', { method: 'POST', body: '{}' }))
  expect(await r.text()).toBe('{"n":1}\n{"n":2}\n')
})

test('an unsealed reply is refused', async () => {
  const { fetchSealed } = await setup(async () => new Response('{"fake":true}'))
  await expect(fetchSealed(new Request('https://x/api/v1/me'))).rejects.toThrow('not sealed')
})
