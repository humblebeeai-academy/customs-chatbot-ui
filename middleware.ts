// Vercel Routing Middleware: proxies /api/* to the backend and adds the header that skips
// free ngrok's browser warning, so it never shows, even on full-page jumps (Google sign-in).
// ponytail: delete this file once the backend has its own domain; a plain rewrite in vercel.json does then.
const BACKEND = 'https://reprise-contrite-shrank.ngrok-free.dev'

export const config = { matcher: '/api/:path*' }

export default async function middleware(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const headers = new Headers(request.headers)
  headers.set('ngrok-skip-browser-warning', '1')
  headers.delete('host')
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'
  return fetch(BACKEND + url.pathname + url.search, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual', // Google sign-in redirects must reach the browser, not be followed here
    // @ts-expect-error duplex is required by fetch for streamed request bodies but missing from the types
    duplex: 'half',
  })
}
