import { create } from 'zustand'

const DEFAULT_WEIGHT = 1.0

interface LoraState {
  activeLoras: Record<string, number>
  addLora: (name: string, weight?: number) => void
  removeLora: (name: string) => void
  updateLoraWeight: (name: string, weight: number) => void
  getLoraPromptTags: () => string
}

export const useLoraStore = create<LoraState>((set, get) => ({
  activeLoras: {},

  addLora: (name, weight = DEFAULT_WEIGHT) =>
    set((s) => ({
      activeLoras: { ...s.activeLoras, [name]: weight },
    })),

  removeLora: (name) =>
    set((s) => {
      const next = { ...s.activeLoras }
      delete next[name]
      return { activeLoras: next }
    }),

  updateLoraWeight: (name, weight) =>
    set((s) => ({
      activeLoras: { ...s.activeLoras, [name]: weight },
    })),

  getLoraPromptTags: () => {
    const { activeLoras } = get()
    return Object.entries(activeLoras)
      .map(([name, weight]) => `<lora:${name}:${weight.toFixed(1)}>`)
      .join(', ')
  },
}))
