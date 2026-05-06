import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PresetTemplateSelector } from '../PresetTemplateSelector'

// Mock react-i18next: return fallback as translated text
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}))

// Mock presetStore so component doesn't access real zustand store
vi.mock('../../store/presetStore', () => ({
  usePresetStore: {
    getState: () => ({
      applyTemplate: vi.fn(),
    }),
  },
}))

describe('PresetTemplateSelector', () => {
  it('renders without crashing', () => {
    render(<PresetTemplateSelector />)
    expect(screen.getByTestId('preset-template-selector')).toBeInTheDocument()
  })

  it('shows Templates title', () => {
    render(<PresetTemplateSelector />)
    expect(screen.getByText('Templates')).toBeInTheDocument()
  })

  it('shows Apply button', () => {
    render(<PresetTemplateSelector />)
    expect(screen.getByTestId('apply-template-button')).toBeInTheDocument()
  })

  it('Apply button is disabled initially', () => {
    render(<PresetTemplateSelector />)
    const button = screen.getByTestId('apply-template-button') as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })
})
