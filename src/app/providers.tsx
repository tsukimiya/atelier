import { useMemo, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SDApiProvider } from '@/features/connection/api/hooks'
import { createSDApiClient } from '@/features/connection/api/client'
import { useConnectionStore } from '@/features/connection/store/connectionStore'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } }
})

function SDApiProviderWrapper({ children }: { children: ReactNode }) {
  const serverUrl = useConnectionStore((s) => s.serverUrl)
  const client = useMemo(() => createSDApiClient(serverUrl), [serverUrl])
  return <SDApiProvider client={client}>{children}</SDApiProvider>
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SDApiProviderWrapper>
        <div className="dark">{children}</div>
      </SDApiProviderWrapper>
    </QueryClientProvider>
  )
}