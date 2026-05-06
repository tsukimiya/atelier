import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TagCategoryPanel } from '../TagCategoryPanel'

const mockCategory = {
  name: 'Test Category',
  tags: [
    { id: 'tag_1', label: 'Tag One', weight: 1.2 },
    { id: 'tag_2', label: 'Tag Two', weight: 0.8 },
  ],
}

describe('TagCategoryPanel', () => {
  it('renders category name and all tags', () => {
    render(
      <TagCategoryPanel
        category={mockCategory}
        selectedTags={new Set()}
        onTagToggle={() => {}}
      />,
    )
    expect(screen.getByText('Test Category')).toBeDefined()
    expect(screen.getByText('Tag One')).toBeDefined()
    expect(screen.getByText('Tag Two')).toBeDefined()
  })

  it('shows weight badges', () => {
    render(
      <TagCategoryPanel
        category={mockCategory}
        selectedTags={new Set()}
        onTagToggle={() => {}}
      />,
    )
    expect(screen.getByText('×1.2')).toBeDefined()
  })

  it('calls onTagToggle on tag click', () => {
    const onToggle = vi.fn()
    render(
      <TagCategoryPanel
        category={mockCategory}
        selectedTags={new Set()}
        onTagToggle={onToggle}
      />,
    )
    fireEvent.click(screen.getByText('Tag One'))
    expect(onToggle).toHaveBeenCalledWith('tag_1')
  })

  it('highlights selected tags', () => {
    render(
      <TagCategoryPanel
        category={mockCategory}
        selectedTags={new Set(['tag_1'])}
        onTagToggle={() => {}}
      />,
    )
    const selectedBtn = screen.getByText('Tag One').closest('button')
    expect(selectedBtn?.className).toContain('bg-primary')
  })
})
