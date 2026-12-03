import { QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { Toaster } from '@/shared/ui/sonner'
import { ThemeProvider } from '@/shared/theme/theme'
import { meQuery } from '@/features/auth'
import { createQueryClient } from './query-client'
import '@/shared/i18n'

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => {
    const client = createQueryClient()
    void client.prefetchQuery(meQuery) // start the session check before route code loads
    return client
  })
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {children}
        <Toaster position="top-center" />
      </ThemeProvider>
    </QueryClientProvider>
  )
}
