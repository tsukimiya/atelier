import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface HistoryEntry {
  id: string
  timestamp: string
  prompt: string
  negativePrompt: string
  sampler: string
  steps: number
  cfg: number
  seed: number
  width: number
  height: number
  imageBase64: string
}

interface HistoryState {
  entries: HistoryEntry[]
  addEntry: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void
  deleteEntry: (id: string) => void
  clearHistory: () => void
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (entry) => set(s => ({
        entries: [{ ...entry, id: crypto.randomUUID(), timestamp: new Date().toISOString() }, ...s.entries].slice(0, 50)
      })),
      deleteEntry: (id) => set(s => ({ entries: s.entries.filter(e => e.id !== id) })),
      clearHistory: () => set({ entries: [] }),
    }),
    {
      name: 'atelier-history',
      partialize: (state) => ({
        entries: state.entries.map(({ imageBase64, ...rest }) => rest),
      }),
    }
  )
)