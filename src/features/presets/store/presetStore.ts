import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useSettingsStore } from '@/features/generation/store/settingsStore'
import { useNegativePromptStore } from '@/features/prompt/store/negativePromptStore'
import type { ContentRatingLevel } from '@/features/content-rating/model/types'
import type { PromptTemplate } from '../data/promptTemplates'

export interface PresetEntry {
  id: string
  name: string
  timestamp: string
  settings: Record<string, unknown>
  tags: Record<string, string[]>
  tagWeights: Record<string, number>
  contentRating: ContentRatingLevel
  prompt: string
  negativePrompt: string
}

interface PresetState {
  presets: PresetEntry[]
  savePreset: (entry: Omit<PresetEntry, 'id' | 'timestamp'>) => void
  loadPreset: (id: string) => PresetEntry | undefined
  deletePreset: (id: string) => void
  exportAll: () => string
  importAll: (json: string) => void
  applyTemplate: (template: PromptTemplate) => void
}

export const usePresetStore = create<PresetState>()(
  persist(
    (set, get) => ({
      presets: [],
      savePreset: (entry) =>
        set((s) => ({
          presets: [
            { ...entry, id: crypto.randomUUID(), timestamp: new Date().toISOString() },
            ...s.presets,
          ],
        })),
      loadPreset: (id) => get().presets.find((p) => p.id === id),
      deletePreset: (id) =>
        set((s) => ({ presets: s.presets.filter((p) => p.id !== id) })),
      exportAll: () => JSON.stringify(get().presets, null, 2),
      importAll: (json) => {
        try {
          const data = JSON.parse(json)
          if (Array.isArray(data)) set({ presets: [...data, ...get().presets] })
        } catch {
          /* invalid JSON - ignore */
        }
      },
      applyTemplate: (template) => {
        const settings = useSettingsStore.getState()
        const negStore = useNegativePromptStore.getState()
        const currentPrompt = settings.fullPrompt
        const currentNeg = negStore.text

        const newPrompt = currentPrompt
          ? `${currentPrompt}, ${template.prompt}`
          : template.prompt
        const newNeg = currentNeg
          ? `${currentNeg}, ${template.negativePrompt}`
          : template.negativePrompt

        settings.updateSettings({ fullPrompt: newPrompt })
        if (template.negativePrompt) negStore.setText(newNeg)
      },
    }),
    { name: 'atelier-presets' },
  ),
)
