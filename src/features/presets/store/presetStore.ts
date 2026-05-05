import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface PresetEntry {
  id: string
  name: string
  timestamp: string
  settings: Record<string, unknown>
  tags: Record<string, string[]>
  tagWeights: Record<string, number>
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
    }),
    { name: 'atelier-presets' },
  ),
)
