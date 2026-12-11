import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Retry only network/server failures, never 4xx (validation, not found, conflict...).
      retry: (failureCount, error) => {
        const status = error?.status
        const retryable = status === 0 || status >= 500
        return retryable && failureCount < 2
      },
    },
  },
})
