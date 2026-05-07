import { describe, it, expect, beforeEach, vi } from 'vitest'
import { captureCurrentState, applyPreset } from '../presetSerializer'
import type { PresetEntry } from '../../store/presetStore'

// ---- hoisted mocks ----
const {
  mockUpdateSettings,
  mockSetText,
  mockClearAll,
  mockToggleTag,
  mockSetTagWeight,
  mockSetContentRating,
  mockSetSections,
  mockSetSection,
  mockSettingsGetState,
  mockNegGetState,
  mockTagGetState,
  mockManualGetState,
} = vi.hoisted(() => {
  const mockUpdateSettings = vi.fn()
  const mockSetText = vi.fn()
  const mockClearAll = vi.fn()
  const mockToggleTag = vi.fn()
  const mockSetTagWeight = vi.fn()
  const mockSetContentRating = vi.fn()
  const mockSetSections = vi.fn()
  const mockSetSection = vi.fn()

  const mockSettingsGetState = vi.fn(() => ({
    fullPrompt: 'test prompt',
    samplerName: 'DPM++ 2M Karras',
    scheduler: 'automatic',
    steps: 28,
    cfgScale: 7,
    seed: -1,
    batchSize: 1,
    nIter: 1,
    width: 512,
    height: 512,
    clipSkip: 2,
    savePngInfo: true,
    enableHr: false,
    hrSamplerName: 'DPM++ 2M Karras',
    hrScale: 2,
    hrUpscaler: 'R-ESRGAN 4x+ Anime6B',
    hrSecondPassSteps: 10,
    denoisingStrength: 0.55,
    updateSettings: mockUpdateSettings,
  }))

  const mockNegGetState = vi.fn(() => ({
    text: 'test neg',
    setText: mockSetText,
  }))

  const mockTagGetState = vi.fn(() => ({
    selectedTags: {},
    tagWeights: {},
    contentRating: 'general',
    clearAll: mockClearAll,
    toggleTag: mockToggleTag,
    setTagWeight: mockSetTagWeight,
    setContentRating: mockSetContentRating,
  }))

  const mockManualGetState = vi.fn(() => ({
    sections: { quality: 'manual quality', character: '', outfit: '', environment: '', pose: '', r18: '' },
    setSections: mockSetSections,
    setSection: mockSetSection,
  }))

  return {
    mockUpdateSettings,
    mockSetText,
    mockClearAll,
    mockToggleTag,
    mockSetTagWeight,
    mockSetContentRating,
    mockSetSections,
    mockSetSection,
    mockSettingsGetState,
    mockNegGetState,
    mockTagGetState,
    mockManualGetState,
  }
})

// ---- module mocks ----
vi.mock('@/features/generation/store/settingsStore', () => ({
  useSettingsStore: { getState: mockSettingsGetState },
}))

vi.mock('@/features/prompt/store/negativePromptStore', () => ({
  useNegativePromptStore: { getState: mockNegGetState },
}))

vi.mock('@/features/tags/store/tagStore', () => ({
  useTagStore: { getState: mockTagGetState },
}))

vi.mock('@/features/prompt/store/manualSectionsStore', () => ({
  useManualSectionsStore: { getState: mockManualGetState },
}))

// ---- reset ----
beforeEach(() => {
  vi.clearAllMocks()
  mockSettingsGetState.mockReturnValue({
    fullPrompt: 'test prompt',
    samplerName: 'DPM++ 2M Karras',
    scheduler: 'automatic',
    steps: 28,
    cfgScale: 7,
    seed: -1,
    batchSize: 1,
    nIter: 1,
    width: 512,
    height: 512,
    clipSkip: 2,
    savePngInfo: true,
    enableHr: false,
    hrSamplerName: 'DPM++ 2M Karras',
    hrScale: 2,
    hrUpscaler: 'R-ESRGAN 4x+ Anime6B',
    hrSecondPassSteps: 10,
    denoisingStrength: 0.55,
    updateSettings: mockUpdateSettings,
  })
  mockNegGetState.mockReturnValue({
    text: 'test neg',
    setText: mockSetText,
  })
  mockTagGetState.mockReturnValue({
    selectedTags: {},
    tagWeights: {},
    contentRating: 'general',
    clearAll: mockClearAll,
    toggleTag: mockToggleTag,
    setTagWeight: mockSetTagWeight,
    setContentRating: mockSetContentRating,
  })
  mockManualGetState.mockReturnValue({
    sections: { quality: 'manual quality', character: '', outfit: '', environment: '', pose: '', r18: '' },
    setSections: mockSetSections,
    setSection: mockSetSection,
  })
})

// ---- tests ----
describe('captureCurrentState', () => {
  it('captures fullPrompt from settingsStore', () => {
    const result = captureCurrentState()
    expect(result.prompt).toBe('test prompt')
  })

  it('captures negativePrompt from negativePromptStore', () => {
    const result = captureCurrentState()
    expect(result.negativePrompt).toBe('test neg')
  })

  it('captures contentRating from tagStore', () => {
    const result = captureCurrentState()
    expect(result.contentRating).toBe('general')
  })

  it('captures populated contentRating from tagStore', () => {
    mockTagGetState.mockReturnValue({
      selectedTags: {},
      tagWeights: {},
      contentRating: 'r18',
      clearAll: mockClearAll,
      toggleTag: mockToggleTag,
      setTagWeight: mockSetTagWeight,
      setContentRating: mockSetContentRating,
    })
    const result = captureCurrentState()
    expect(result.contentRating).toBe('r18')
  })

  it('captures empty prompt when fullPrompt is empty', () => {
    mockSettingsGetState.mockReturnValue({
      fullPrompt: '',
      samplerName: 'DPM++ 2M Karras',
      scheduler: 'automatic',
      steps: 28,
      cfgScale: 7,
      seed: -1,
      batchSize: 1,
      nIter: 1,
      width: 512,
      height: 512,
      clipSkip: 2,
      savePngInfo: true,
      enableHr: false,
      hrSamplerName: 'DPM++ 2M Karras',
      hrScale: 2,
      hrUpscaler: 'R-ESRGAN 4x+ Anime6B',
      hrSecondPassSteps: 10,
      denoisingStrength: 0.55,
      updateSettings: mockUpdateSettings,
    })
    const result = captureCurrentState()
    expect(result.prompt).toBe('')
  })

  it('captures manualSections from manualSectionsStore', () => {
    const result = captureCurrentState()
    expect(result.manualSections).toEqual({
      quality: 'manual quality',
      character: '',
      outfit: '',
      environment: '',
      pose: '',
      r18: '',
    })
  })
})

describe('applyPreset', () => {
  const basePreset: Omit<PresetEntry, 'id' | 'timestamp'> = {
    name: 'test',
    settings: {},
    tags: {},
    tagWeights: {},
    contentRating: 'general',
    prompt: '',
    negativePrompt: '',
  }

  it('applies fullPrompt via updateSettings', () => {
    applyPreset({
      ...basePreset,
      prompt: 'saved prompt',
      negativePrompt: '',
    } as PresetEntry)

    expect(mockUpdateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ fullPrompt: 'saved prompt' }),
    )
  })

  it('applies negativePrompt via setText', () => {
    applyPreset({
      ...basePreset,
      prompt: '',
      negativePrompt: 'saved neg',
    } as PresetEntry)

    expect(mockSetText).toHaveBeenCalledWith('saved neg')
  })

  it('does not call setText when negativePrompt is empty', () => {
    applyPreset({
      ...basePreset,
      prompt: 'saved prompt',
      negativePrompt: '',
    } as PresetEntry)

    expect(mockSetText).not.toHaveBeenCalled()
  })

  it('restores contentRating via setContentRating', () => {
    applyPreset({
      ...basePreset,
      contentRating: 'r18',
    } as PresetEntry)

    expect(mockSetContentRating).toHaveBeenCalledWith('r18')
  })

  it('does not call setContentRating when contentRating is empty', () => {
    applyPreset({
      ...basePreset,
      contentRating: '' as unknown as PresetEntry['contentRating'],
    } as PresetEntry)

    expect(mockSetContentRating).not.toHaveBeenCalled()
  })

  it('restores manualSections via setSections when present', () => {
    const sections = { quality: 'saved q', character: 'saved c', outfit: '', environment: '', pose: '', r18: '' }
    applyPreset({
      ...basePreset,
      manualSections: sections,
    } as PresetEntry)

    expect(mockSetSections).toHaveBeenCalledWith(sections)
  })

  it('falls back to setSection quality when manualSections is missing but prompt exists', () => {
    applyPreset({
      ...basePreset,
      prompt: 'legacy prompt',
    } as PresetEntry)

    expect(mockSetSection).toHaveBeenCalledWith('quality', 'legacy prompt')
  })
})
