import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { TentaclePanel } from '../TentaclePanel'

vi.mock('../../api/loadRatingData', () => ({
  loadRatingData: vi.fn(() =>
    Promise.resolve({
      categories: [{ name: 'Creature Test', tags: [{ id: 'c1', label: 'Tag', weight: 1.0 }] }],
    }),
  ),
}))

describe('TentaclePanel', () => {
  it('renders categories after load', async () => {
    render(<TentaclePanel />)
    await waitFor(() => {
      expect(screen.getByText('Creature Test')).toBeDefined()
    })
  })
})