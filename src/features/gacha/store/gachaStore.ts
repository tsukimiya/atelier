import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface GachaState {
  selectedForDynamic: string[]
  toggleDynamicSelection: (tag: string) => void
  clearDynamicSelection: () => void
}

export const useGachaStore = create<GachaState>()(
  persist(
    (set) => ({
      selectedForDynamic: [],

      toggleDynamicSelection: (tag) =>
        set((s) => ({
          selectedForDynamic: s.selectedForDynamic.includes(tag)
            ? s.selectedForDynamic.filter((t) => t !== tag)
            : [...s.selectedForDynamic, tag],
        })),

      clearDynamicSelection: () => set({ selectedForDynamic: [] }),
    }),
    { name: 'atelier-gacha' },
  ),
)
