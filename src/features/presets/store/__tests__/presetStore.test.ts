import { describe, it, expect, beforeEach, vi } from 'vitest'

// ---- hoisted mocks ----
const { mockSetSection, mockSetText, mockManualGetState, mockNegGetState } =
  vi.hoisted(() => {
    const mockSetSection = vi.fn()
    const mockSetText = vi.fn()
    const mockManualGetState = vi.fn(() => ({
      sections: { quality: '', character: '', outfit: '', environment: '', pose: '', r18: '' },
      setSection: mockSetSection,
    }))
    const mockNegGetState = vi.fn(() => ({
      text: '',
      setText: mockSetText,
    }))
    return { mockSetSection, mockSetText, mockManualGetState, mockNegGetState }
  })

// Mock persist to be a pass-through so the store works without localStorage
vi.mock('zustand/middleware', () => ({
  persist: (config: unknown) => config,
}))

vi.mock('@/features/prompt/store/manualSectionsStore', () => ({
  useManualSectionsStore: { getState: mockManualGetState },
}))

vi.mock('@/features/prompt/store/negativePromptStore', () => ({
  useNegativePromptStore: { getState: mockNegGetState },
}))

vi.mock('@/features/generation/store/settingsStore', () => ({
  useSettingsStore: { getState: vi.fn(() => ({ fullPrompt: '' })) },
}))

import { usePresetStore } from '../presetStore'

const dummyTemplate = {
  id: 'tpl-1',
  nameJa: 'Test Template',
  nameEn: 'Test Template',
  prompt: 'template prom',
  negativePrompt: 'template neg',
}

describe('applyTemplate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    usePresetStore.setState({ presets: [] })
  })

  it('injects template prompt into quality section when empty', () => {
    mockManualGetState.mockReturnValue({
      sections: { quality: '', character: '', outfit: '', environment: '', pose: '', r18: '' },
      setSection: mockSetSection,
    })
    mockNegGetState.mockReturnValue({ text: '', setText: mockSetText })

    usePresetStore.getState().applyTemplate(dummyTemplate)

    expect(mockSetSection).toHaveBeenCalledWith('quality', 'template prom')
  })

  it('merges template prompt with existing quality section', () => {
    mockManualGetState.mockReturnValue({
      sections: { quality: 'existing', character: '', outfit: '', environment: '', pose: '', r18: '' },
      setSection: mockSetSection,
    })
    mockNegGetState.mockReturnValue({ text: '', setText: mockSetText })

    usePresetStore.getState().applyTemplate(dummyTemplate)

    expect(mockSetSection).toHaveBeenCalledWith('quality', 'existing, template prom')
  })

  it('appends negative prompt when both non-empty', () => {
    mockManualGetState.mockReturnValue({
      sections: { quality: '', character: '', outfit: '', environment: '', pose: '', r18: '' },
      setSection: mockSetSection,
    })
    mockNegGetState.mockReturnValue({ text: 'existing neg', setText: mockSetText })

    usePresetStore.getState().applyTemplate(dummyTemplate)

    expect(mockSetText).toHaveBeenCalledWith('existing neg, template neg')
  })

  it('does not call setText when template has empty negativePrompt', () => {
    mockManualGetState.mockReturnValue({
      sections: { quality: '', character: '', outfit: '', environment: '', pose: '', r18: '' },
      setSection: mockSetSection,
    })
    mockNegGetState.mockReturnValue({ text: 'existing neg', setText: mockSetText })

    usePresetStore.getState().applyTemplate({
      ...dummyTemplate,
      negativePrompt: '',
    })

    expect(mockSetText).not.toHaveBeenCalled()
  })
})
