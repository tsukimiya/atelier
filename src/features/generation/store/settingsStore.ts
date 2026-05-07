import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface GenerationSettings {
  samplerName: string
  scheduler: string
  steps: number
  cfgScale: number
  seed: number
  batchSize: number
  nIter: number
  width: number
  height: number
  clipSkip: number
  savePngInfo: boolean
  enableHr: boolean
  hrSamplerName: string
  hrScale: number
  hrUpscaler: string
  hrSecondPassSteps: number
  denoisingStrength: number
  fullPrompt: string
}

export interface GenerationPreset {
  name: string
  settings: Partial<GenerationSettings>
}

const DEFAULTS: GenerationSettings = {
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
  fullPrompt: '',
}

interface GenerationSettingsState extends GenerationSettings {
  updateSettings: (partial: Partial<GenerationSettings>) => void
  resetToDefaults: () => void
  applyPreset: (preset: GenerationPreset) => void
}

export const useSettingsStore = create<GenerationSettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      updateSettings: (partial) => set(partial),
      resetToDefaults: () => set(DEFAULTS),
      applyPreset: (preset) => set(preset.settings),
    }),
    { name: 'atelier-settings' },
  ),
)
