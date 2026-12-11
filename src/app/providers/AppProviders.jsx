import { QueryClientProvider } from '@tanstack/react-query'
import { ActiveProjectProvider } from '@/features/projects'
import { queryClient } from '@/lib/queryClient'

export default function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ActiveProjectProvider>{children}</ActiveProjectProvider>
    </QueryClientProvider>
  )
}
