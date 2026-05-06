import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ContentRatingPicker } from '../ContentRatingPicker'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

const mockSetContentRating = vi.fn()

vi.mock('@/features/tags/store/tagStore', () => ({
  useTagStore: vi.fn((selector) => {
    const state = {
      contentRating: 'general' as const,
      setContentRating: mockSetContentRating,
    }
    return selector ? selector(state) : state
  }),
}))

describe('ContentRatingPicker', () => {
  it('renders nothing when closed', () => {
    const { container } = render(<ContentRatingPicker open={false} onClose={() => {}} />)
    expect(container.innerHTML).toBe('')
  })

  it('renders 4 rating cards when open', () => {
    render(<ContentRatingPicker open={true} onClose={() => {}} />)
    expect(screen.getByText('contentRating.general')).toBeDefined()
    expect(screen.getByText('contentRating.r15')).toBeDefined()
    expect(screen.getByText('contentRating.r18')).toBeDefined()
    expect(screen.getByText('contentRating.tentacle')).toBeDefined()
  })

  it('calls setContentRating and closes on card click', () => {
    const onClose = vi.fn()
    render(<ContentRatingPicker open={true} onClose={onClose} />)
    fireEvent.click(screen.getByText('contentRating.r18'))
    expect(mockSetContentRating).toHaveBeenCalledWith('r18')
    expect(onClose).toHaveBeenCalled()
  })
})
