import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface QualityState {
  selectedTags: string[]
  toggleTag: (tag: string) => void
  clearAll: () => void
  getPromptPrefix: () => string
}

export const useQualityStore = create<QualityState>()(
  persist(
    (set, get) => ({
      selectedTags: [],
      toggleTag: (tag) =>
        set((s) => ({
          selectedTags: s.selectedTags.includes(tag)
            ? s.selectedTags.filter((t) => t !== tag)
            : [...s.selectedTags, tag],
        })),
      clearAll: () => set({ selectedTags: [] }),
      getPromptPrefix: () => get().selectedTags.join(', '),
    }),
    { name: 'atelier-quality-tags' }
  )
)