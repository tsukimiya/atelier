import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { R15Panel } from '../R15Panel'
import { clearRatingCache } from '../../api/loadRatingData'

vi.mock('../../api/loadRatingData', () => ({
  loadRatingData: vi.fn(() =>
    Promise.resolve({
      categories: [{ name: 'Test', tags: [{ id: 't1', label: 'Tag', weight: 1.0 }] }],
    }),
  ),
  clearRatingCache: vi.fn(),
}))

beforeEach(() => {
  clearRatingCache()
})

describe('R15Panel', () => {
  it('renders categories after load', async () => {
    render(<R15Panel />)
    await waitFor(() => {
      expect(screen.getByText('Test')).toBeDefined()
    })
  })
})