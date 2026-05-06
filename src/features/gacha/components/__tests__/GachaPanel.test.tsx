import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { GachaPanel } from '../GachaPanel'

// Mock stores
vi.mock('../../store/lockStore', () => ({
  useLockStore: vi.fn(() => ({
    lockOutfit: false,
    lockAppearance: false,
    lockShot: false,
    toggleLockOutfit: vi.fn(),
    toggleLockAppearance: vi.fn(),
    toggleLockShot: vi.fn(),
  })),
}))

vi.mock('../../hooks/useGacha', () => ({
  useGacha: vi.fn(() => ({
    randomizeCharacter: vi.fn(),
    randomizeAll: vi.fn(),
    randomizeForce: vi.fn(),
    lastResult: null,
  })),
}))

vi.mock('../../store/gachaStore', () => ({
  useGachaStore: vi.fn(() => ({
    selectedForDynamic: [],
    toggleDynamicSelection: vi.fn(),
    clearDynamicSelection: vi.fn(),
  })),
}))

vi.mock('@/features/generation/store/settingsStore', () => ({
  useSettingsStore: vi.fn(() => ({
    fullPrompt: '',
    updateSettings: vi.fn(),
  })),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

describe('GachaPanel', () => {
  it('renders without crashing', () => {
    const { container } = render(<GachaPanel />)
    expect(container).toBeDefined()
  })
})
