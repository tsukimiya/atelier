import { describe, it, expect, beforeEach, vi } from 'vitest'
import { screen, waitFor, fireEvent } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { renderWithProviders } from '@/test/utils'
import { server } from '@/mocks/server'
import { ConnectionSetup } from '../components/ConnectionSetup'
import { useConnectionStore } from '../store/connectionStore'

vi.mock('zustand/middleware', () => ({
  persist: (config: unknown) => config,
}))

describe('ConnectionSetup', () => {
  beforeEach(() => {
    useConnectionStore.setState({
      serverUrl: 'http://localhost:7860',
      isConnected: false,
      lastError: null,
      connectionHistory: [],
    })
  })

  it('shows connected badge after successful connection test', async () => {
    renderWithProviders(<ConnectionSetup />)

    const testButton = screen.getByRole('button', { name: /test connection/i })
    fireEvent.click(testButton)

    await waitFor(() => {
      expect(screen.getByText('Connected')).toBeInTheDocument()
    })

    const badge = screen.getByText('Connected')
    expect(badge).toBeInTheDocument()
  })

  it('shows CORS fix instructions on 403 error', async () => {
    server.use(
      http.get('*/sdapi/v1/cmd-flags', () => {
        return new HttpResponse(null, { status: 403 })
      }),
    )

    renderWithProviders(<ConnectionSetup />)

    const testButton = screen.getByRole('button', { name: /test connection/i })
    fireEvent.click(testButton)

    await waitFor(() => {
      expect(
        screen.getByText(
          /CORS blocked — add `--cors-allow-origins=http:\/\/localhost:5174` to your SD WebUI launch command/,
        ),
      ).toBeInTheDocument()
    })
  })

  it('shows cannot reach server message on network error', async () => {
    server.use(
      http.get('*/sdapi/v1/cmd-flags', () => {
        return HttpResponse.error()
      }),
    )

    renderWithProviders(<ConnectionSetup />)

    const testButton = screen.getByRole('button', { name: /test connection/i })
    fireEvent.click(testButton)

    await waitFor(() => {
      expect(
        screen.getByText(
          /Cannot reach server — check if SD WebUI is running at/,
        ),
      ).toBeInTheDocument()
    })
  })

  it('persists connection history after successful test', async () => {
    renderWithProviders(<ConnectionSetup />)

    const testButton = screen.getByRole('button', { name: /test connection/i })
    fireEvent.click(testButton)

    await waitFor(() => {
      expect(screen.getByText('Connected')).toBeInTheDocument()
    })

    expect(
      screen.getByText('http://localhost:7860'),
    ).toBeInTheDocument()
  })
})
