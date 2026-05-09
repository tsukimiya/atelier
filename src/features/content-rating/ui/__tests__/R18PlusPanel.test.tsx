import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { R18PlusPanel } from '../R18PlusPanel'

vi.mock('../../api/loadRatingData', () => ({
  loadRatingData: vi.fn(() =>
    Promise.resolve({
      categories: [{ name: 'Creature Test', tags: [{ id: 'c1', label: 'Tag', weight: 1.0 }] }],
    }),
  ),
}))

describe('R18PlusPanel', () => {
  it('renders categories after load', async () => {
    render(<R18PlusPanel />)
    await waitFor(() => {
      expect(screen.getByText('Creature Test')).toBeDefined()
    })
  })
})
