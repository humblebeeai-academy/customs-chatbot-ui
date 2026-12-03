import { setupWorker } from 'msw/browser'
import { loadChats, saveChats } from './db'
import { handlers } from './handlers'

export async function startMockApi() {
  loadChats()
  const worker = setupWorker(...handlers)
  worker.events.on('response:mocked', saveChats)
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
}
