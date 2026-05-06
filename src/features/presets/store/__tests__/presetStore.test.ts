import { describe, it, expect, beforeEach, vi } from 'vitest'

// ---- hoisted mocks ----
const { mockUpdateSettings, mockSetText, mockSettingsGetState, mockNegGetState } =
  vi.hoisted(() => {
    const mockUpdateSettings = vi.fn()
    const mockSetText = vi.fn()
    const mockSettingsGetState = vi.fn(() => ({
      fullPrompt: '',
      updateSettings: mockUpdateSettings,
    }))
    const mockNegGetState = vi.fn(() => ({
      text: '',
      setText: mockSetText,
    }))
    return { mockUpdateSettings, mockSetText, mockSettingsGetState, mockNegGetState }
  })

// Mock persist to be a pass-through so the store works without localStorage
vi.mock('zustand/middleware', () => ({
  persist: (config: unknown) => config,
}))

vi.mock('@/features/generation/store/settingsStore', () => ({
  useSettingsStore: { getState: mockSettingsGetState },
}))

vi.mock('@/features/prompt/store/negativePromptStore', () => ({
  useNegativePromptStore: { getState: mockNegGetState },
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

  it('appends template prompt to existing prompt', () => {
    mockSettingsGetState.mockReturnValue({
      fullPrompt: 'existing',
      updateSettings: mockUpdateSettings,
    })
    mockNegGetState.mockReturnValue({ text: '', setText: mockSetText })

    usePresetStore.getState().applyTemplate(dummyTemplate)

    expect(mockUpdateSettings).toHaveBeenCalledWith({
      fullPrompt: 'existing, template prom',
    })
  })

  it('sets prompt directly when existing is empty', () => {
    mockSettingsGetState.mockReturnValue({
      fullPrompt: '',
      updateSettings: mockUpdateSettings,
    })
    mockNegGetState.mockReturnValue({ text: '', setText: mockSetText })

    usePresetStore.getState().applyTemplate(dummyTemplate)

    expect(mockUpdateSettings).toHaveBeenCalledWith({
      fullPrompt: 'template prom',
    })
  })

  it('appends negative prompt when both non-empty', () => {
    mockSettingsGetState.mockReturnValue({
      fullPrompt: 'p',
      updateSettings: mockUpdateSettings,
    })
    mockNegGetState.mockReturnValue({ text: 'existing neg', setText: mockSetText })

    usePresetStore.getState().applyTemplate(dummyTemplate)

    expect(mockSetText).toHaveBeenCalledWith('existing neg, template neg')
  })

  it('does not call setText when template has empty negativePrompt', () => {
    mockSettingsGetState.mockReturnValue({
      fullPrompt: 'p',
      updateSettings: mockUpdateSettings,
    })
    mockNegGetState.mockReturnValue({ text: 'existing neg', setText: mockSetText })

    usePresetStore.getState().applyTemplate({
      ...dummyTemplate,
      negativePrompt: '',
    })

    expect(mockSetText).not.toHaveBeenCalled()
  })
})
