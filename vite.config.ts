import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import vercel from './vercel.json' with { type: 'json' }

// dev server: /api goes to the customs-rag backend, so the session cookie stays first-party
const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:8000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { proxy: { '/api': apiTarget } },
  // the production security headers (vercel.json), so e2e runs under the same CSP and any violation fails a test
  preview: { headers: Object.fromEntries(vercel.headers[0]!.headers.map((h) => [h.key, h.value])) },
})
