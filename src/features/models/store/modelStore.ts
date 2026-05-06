import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ModelState {
  selectedModel: string
  setSelectedModel: (model: string) => void
  clearSelectedModel: () => void
}

export const useModelStore = create<ModelState>()(
  persist(
    (set) => ({
      selectedModel: '',

      setSelectedModel: (model) => set({ selectedModel: model }),

      clearSelectedModel: () => set({ selectedModel: '' }),
    }),
    {
      name: 'atelier-selected-model',
    },
  ),
)
