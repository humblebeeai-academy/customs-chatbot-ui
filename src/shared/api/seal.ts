/**
 * Sealed requests: the proxy and tunnel between this page and the API see only ciphertext.
 * Each request gets a fresh AES-256-GCM key, wrapped with the server's RSA-OAEP public key that is
 * pinned in this build (VITE_SEAL_PUBLIC_KEY), so nothing in between can swap it. Bodies travel as
 * base64(iv || ciphertext) bound to "METHOD path"; replies are bound to "METHOD path response".
 * Mirrors app/api/seal.py in the backend.
 */

const IV = 12
const encoder = new TextEncoder()

const b64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const unb64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

async function seal(key: CryptoKey, data: BufferSource, aad: BufferSource): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, data)
  return b64(new Uint8Array([...iv, ...new Uint8Array(ct)]))
}

async function unseal(key: CryptoKey, token: string, aad: BufferSource): Promise<string> {
  const raw = unb64(token.trim())
  const iv = raw.slice(0, IV)
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, raw.slice(IV))
  return new TextDecoder().decode(plain)
}

/** Opens an NDJSON stream line by line as it arrives. */
function openLines(
  body: ReadableStream<Uint8Array<ArrayBuffer>>,
  key: CryptoKey,
  aad: BufferSource,
): ReadableStream<Uint8Array> {
  let buffer = ''
  const open = async (line: string, out: TransformStreamDefaultController<Uint8Array>) => {
    if (line.trim()) out.enqueue(encoder.encode(`${await unseal(key, line, aad)}\n`))
  }
  return body.pipeThrough(new TextDecoderStream()).pipeThrough(
    new TransformStream<string, Uint8Array>({
      async transform(chunk, out) {
        const lines = (buffer + chunk).split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) await open(line, out) // oxlint-disable-line no-await-in-loop -- lines must stay in order
      },
      flush: (out) => open(buffer, out),
    }),
  )
}

/** A fetch that seals every request and opens every reply; an unsealed reply is refused as a network failure. */
export function sealedFetch(publicKeyB64: string, inner: typeof fetch = (r) => globalThis.fetch(r)) {
  const publicKey = crypto.subtle.importKey(
    'spki',
    unb64(publicKeyB64),
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt'],
  )
  return async (request: Request): Promise<Response> => {
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
      'encrypt',
      'decrypt',
    ])
    const raw = await crypto.subtle.exportKey('raw', key)
    const wrapped = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, await publicKey, raw)
    const route = `${request.method} ${new URL(request.url).pathname}`
    const plain = await request.arrayBuffer()
    const headers = new Headers(request.headers)
    headers.set('X-Seal-Key', b64(wrapped))
    const response = await inner(
      new Request(request.url, {
        method: request.method,
        headers,
        body: plain.byteLength ? await seal(key, plain, encoder.encode(route)) : undefined,
        credentials: request.credentials,
        signal: request.signal,
      }),
    )
    if (response.headers.get('X-Sealed') !== '1') throw new TypeError('the API reply was not sealed')
    const aad = encoder.encode(`${route} response`)
    const outHeaders = new Headers(response.headers)
    outHeaders.delete('Content-Length')
    const init = { status: response.status, statusText: response.statusText, headers: outHeaders }
    if (!response.body || response.status === 204) return new Response(null, init)
    if (response.headers.get('Content-Type')?.startsWith('application/x-ndjson'))
      return new Response(openLines(response.body, key, aad), init)
    const token = await response.text()
    return new Response(token ? await unseal(key, token, aad) : null, init)
  }
}
