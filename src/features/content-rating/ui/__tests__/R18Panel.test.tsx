import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { R18Panel } from '../R18Panel'
import { clearRatingCache } from '../../api/loadRatingData'

vi.mock('../../api/loadRatingData', () => ({
  loadRatingData: vi.fn(() =>
    Promise.resolve({
      categories: [{ name: 'Adult Test', tags: [{ id: 'a1', label: 'Tag', weight: 1.0 }] }],
    }),
  ),
  clearRatingCache: vi.fn(),
}))

beforeEach(() => {
  clearRatingCache()
})

describe('R18Panel', () => {
  it('renders categories after load', async () => {
    render(<R18Panel />)
    await waitFor(() => {
      expect(screen.getByText('Adult Test')).toBeDefined()
    })
  })
})