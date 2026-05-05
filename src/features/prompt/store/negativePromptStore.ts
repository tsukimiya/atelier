import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface NegPromptState {
  text: string
  setText: (t: string) => void
  clear: () => void
}

export const useNegativePromptStore = create<NegPromptState>()(
  persist(
    (set) => ({
      text: '',
      setText: (t) => set({ text: t }),
      clear: () => set({ text: '' }),
    }),
    { name: 'atelier-negative-prompt' }
  )
)