import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface FineTuneState {
  luxury: number
  exposure: number
  sexy: number
  age: number
  breast: number
  body: number
  detail: number
  soft: number
  contrast: number
  color: number
  motion: number
  fabric: number
  accessory: number
  hairVolume: number
  eyes: number
  shadow: number
  setValue: (key: string, value: number) => void
  resetAll: () => void
}

const defaults = {
  luxury: 0,
  exposure: 0,
  sexy: 0,
  age: 0,
  breast: 0,
  body: 0,
  detail: 0,
  soft: 0,
  contrast: 0,
  color: 0,
  motion: 0,
  fabric: 0,
  accessory: 0,
  hairVolume: 0,
  eyes: 0,
  shadow: 0,
}

export const useFineTuneStore = create<FineTuneState>()(
  persist(
    (set) => ({
      ...defaults,
      setValue: (key, value) =>
        set({ [key]: Math.max(-1, Math.min(1, value)) }),
      resetAll: () => set(defaults),
    }),
    { name: 'atelier-finetune' },
  ),
)
