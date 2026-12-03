import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import '@/app/styles.css'

async function start() {
  // literal env check so production builds drop the mock code entirely
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    try {
      await import('@/mocks/browser').then((m) => m.startMockApi())
    } catch (error) {
      console.error('Mock API failed to start; requests go to the real backend', error) // e.g. browsers without service workers
    }
  }
  const root = document.getElementById('root')
  if (!root) throw new Error('#root element missing in index.html')
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void start()
