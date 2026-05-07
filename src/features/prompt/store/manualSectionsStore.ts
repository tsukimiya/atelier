import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PromptSections } from '../hooks/usePromptBuilder'

const EMPTY_SECTIONS: PromptSections = {
  quality: '',
  character: '',
  outfit: '',
  environment: '',
  pose: '',
  r18: '',
}

interface ManualSectionsState {
  sections: PromptSections
  setSection: (key: keyof PromptSections, value: string) => void
  setSections: (sections: PromptSections) => void
  clearAll: () => void
}

export const useManualSectionsStore = create<ManualSectionsState>()(
  persist(
    (set) => ({
      sections: { ...EMPTY_SECTIONS },
      setSection: (key, value) =>
        set((s) => ({ sections: { ...s.sections, [key]: value } })),
      setSections: (sections) => set({ sections }),
      clearAll: () => set({ sections: { ...EMPTY_SECTIONS } }),
    }),
    { name: 'atelier-manual-sections' },
  ),
)
