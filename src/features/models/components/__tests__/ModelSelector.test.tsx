import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactElement } from 'react'
import { ModelSelector } from '../ModelSelector'

// ---- hoisted mocks ----
const { mockConnectionStore, mockUseModels, mockUseSDApi } = vi.hoisted(() => ({
  mockConnectionStore: vi.fn(),
  mockUseModels: vi.fn(),
  mockUseSDApi: vi.fn(),
}))

vi.mock('@/features/connection/store/connectionStore', () => ({
  useConnectionStore: mockConnectionStore,
}))

vi.mock('@/features/connection/api/hooks', () => ({
  useModels: mockUseModels,
  useSDApi: mockUseSDApi,
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

function renderWithProviders(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      {ui}
    </QueryClientProvider>,
  )
}

const mockModelsData = [
  { model_name: 'sd_xl_base_1.0', title: 'SDXL Base 1.0', hash: 'abc', sha256: 'def', filename: 'sd_xl_base_1.0.safetensors', config: null },
  { model_name: 'v1-5-pruned', title: 'Stable Diffusion 1.5', hash: '123', sha256: '456', filename: 'v1-5-pruned.safetensors', config: null },
]

describe('ModelSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default mock: connected with model data
    mockConnectionStore.mockImplementation((selector?: (s: Record<string, unknown>) => unknown) => {
      const state = { isConnected: true }
      return selector ? selector(state) : state
    })
    mockUseModels.mockReturnValue({
      data: mockModelsData,
      isLoading: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    })
    mockUseSDApi.mockReturnValue({
      setOptions: vi.fn(() => Promise.resolve()),
    })
  })

  it('renders the select placeholder', () => {
    renderWithProviders(<ModelSelector />)
    // The SelectTrigger shows the placeholder text when no model is selected
    expect(screen.getByText('models.selectPlaceholder')).toBeInTheDocument()
  })

  it('shows the current model name from the first model in the list', () => {
    renderWithProviders(<ModelSelector />)
    // The component displays the first model's model_name in the status area
    expect(screen.getByText('sd_xl_base_1.0')).toBeInTheDocument()
  })

  it('renders the apply button', () => {
    renderWithProviders(<ModelSelector />)
    expect(screen.getByText('models.apply')).toBeInTheDocument()
  })

  it('renders the refresh button with aria-label', () => {
    renderWithProviders(<ModelSelector />)
    expect(screen.getByLabelText('models.refreshLabel')).toBeInTheDocument()
  })

  it('renders nothing when not connected', () => {
    mockConnectionStore.mockImplementation((selector?: (s: Record<string, unknown>) => unknown) => {
      const state = { isConnected: false }
      return selector ? selector(state) : state
    })

    const { container } = renderWithProviders(<ModelSelector />)
    expect(container.innerHTML).toBe('')
  })

  it('shows loading indicator when models are loading', () => {
    mockUseModels.mockReturnValue({
      data: [],
      isLoading: true,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    })

    renderWithProviders(<ModelSelector />)
    expect(screen.getByText('models.loading')).toBeInTheDocument()
  })

  it('shows error state when models fail to load', () => {
    mockUseModels.mockReturnValue({
      data: [],
      isLoading: false,
      isError: true,
      isFetching: false,
      refetch: vi.fn(),
    })

    renderWithProviders(<ModelSelector />)
    expect(screen.getByText('models.loadError')).toBeInTheDocument()
    expect(screen.getByText('common.retry')).toBeInTheDocument()
  })

  it('shows empty state when no models available', () => {
    mockUseModels.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    })

    renderWithProviders(<ModelSelector />)
    expect(screen.getByText('models.noModels')).toBeInTheDocument()
  })
})
