import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ContentRatingSelector } from '../ContentRatingSelector'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('@/features/tags/store/tagStore', () => ({
  useTagStore: vi.fn((selector) => {
    const state = { contentRating: 'r15' as const }
    return selector ? selector(state) : state
  }),
}))

describe('ContentRatingSelector', () => {
  it('renders with current rating label', () => {
    render(<ContentRatingSelector onOpenPicker={() => {}} />)
    expect(screen.getByText('contentRating.r15')).toBeDefined()
  })

  it('calls onOpenPicker on click', () => {
    const onOpen = vi.fn()
    render(<ContentRatingSelector onOpenPicker={onOpen} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onOpen).toHaveBeenCalledOnce()
  })
})
