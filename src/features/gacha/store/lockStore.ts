import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface LockState {
  lockOutfit: boolean
  lockAppearance: boolean
  lockShot: boolean
  toggleLockOutfit: () => void
  toggleLockAppearance: () => void
  toggleLockShot: () => void
}

export const useLockStore = create<LockState>()(
  persist(
    (set) => ({
      lockOutfit: false,
      lockAppearance: false,
      lockShot: false,
      toggleLockOutfit: () => set((s) => ({ lockOutfit: !s.lockOutfit })),
      toggleLockAppearance: () => set((s) => ({ lockAppearance: !s.lockAppearance })),
      toggleLockShot: () => set((s) => ({ lockShot: !s.lockShot })),
    }),
    { name: 'atelier-locks' },
  ),
)
