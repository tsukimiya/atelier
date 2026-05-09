import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppLayout } from '@/app/layout'
import { SDApiProvider } from '@/features/connection/api/hooks'
import { createSDApiClient } from '@/features/connection/api/client'

it('renders 3-column layout', () => {
  const client = createSDApiClient('http://localhost:7860')
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <SDApiProvider client={client}>
        <AppLayout />
      </SDApiProvider>
    </QueryClientProvider>
  )
  expect(screen.getByText('Atelier')).toBeInTheDocument()
  // サイドバーはジャンル未選択時にガイダンスを表示（日本語または英語）
  expect(screen.getByText(/Select a genre|ジャンルがありません/)).toBeInTheDocument()
})