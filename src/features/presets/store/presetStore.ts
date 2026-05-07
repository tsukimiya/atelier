import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useSettingsStore } from '@/features/generation/store/settingsStore'
import { useNegativePromptStore } from '@/features/prompt/store/negativePromptStore'
import { useManualSectionsStore } from '@/features/prompt/store/manualSectionsStore'
import { mergePromptText } from '@/features/prompt/utils/promptUtils'
import type { ContentRatingLevel } from '@/features/content-rating/model/types'
import type { PromptSections } from '@/features/prompt/hooks/usePromptBuilder'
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
  /** v2: セクション単位の手動入力状態（旧プリセットは未保存） */
  manualSections?: PromptSections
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
        // テンプレートの prompt を manualSections.quality にマージ注入
        const manualStore = useManualSectionsStore.getState()
        const currentQuality = manualStore.sections.quality
        const newQuality = currentQuality
          ? mergePromptText(currentQuality, template.prompt)
          : template.prompt
        manualStore.setSection('quality', newQuality)

        // ネガティブプロンプトは既存ロジックを維持
        const negStore = useNegativePromptStore.getState()
        const currentNeg = negStore.text
        if (template.negativePrompt) {
          const newNeg = currentNeg
            ? mergePromptText(currentNeg, template.negativePrompt)
            : template.negativePrompt
          negStore.setText(newNeg)
        }
      },
    }),
    { name: 'atelier-presets' },
  ),
)
