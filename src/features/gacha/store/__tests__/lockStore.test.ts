import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

const STORAGE_KEY = 'atelier-locks'

type StoreType = typeof import('../lockStore') extends { useLockStore: infer S } ? S : never

function createMockStorage() {
  const store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { Object.keys(store).forEach((k) => delete store[k]) },
    get length() { return Object.keys(store).length },
    key: (index: number) => Object.keys(store)[index] ?? null,
  }
}

let useLockStore: StoreType

beforeEach(async () => {
  vi.stubGlobal('localStorage', createMockStorage())
  vi.resetModules()
  const mod = await import('../lockStore')
  useLockStore = mod.useLockStore
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('lockStore', () => {
  describe('initial state', () => {
    it('has all locks disabled by default', () => {
      const state = useLockStore.getState()
      expect(state.lockOutfit).toBe(false)
      expect(state.lockAppearance).toBe(false)
      expect(state.lockShot).toBe(false)
    })
  })

  describe('toggleLockOutfit', () => {
    it('toggles outfit lock on', () => {
      useLockStore.getState().toggleLockOutfit()
      expect(useLockStore.getState().lockOutfit).toBe(true)
    })

    it('toggles outfit lock off', () => {
      useLockStore.getState().toggleLockOutfit()
      useLockStore.getState().toggleLockOutfit()
      expect(useLockStore.getState().lockOutfit).toBe(false)
    })
  })

  describe('toggleLockAppearance', () => {
    it('toggles appearance lock on', () => {
      useLockStore.getState().toggleLockAppearance()
      expect(useLockStore.getState().lockAppearance).toBe(true)
    })

    it('toggles appearance lock off', () => {
      useLockStore.getState().toggleLockAppearance()
      useLockStore.getState().toggleLockAppearance()
      expect(useLockStore.getState().lockAppearance).toBe(false)
    })
  })

  describe('toggleLockShot', () => {
    it('toggles shot lock on', () => {
      useLockStore.getState().toggleLockShot()
      expect(useLockStore.getState().lockShot).toBe(true)
    })

    it('toggles shot lock off', () => {
      useLockStore.getState().toggleLockShot()
      useLockStore.getState().toggleLockShot()
      expect(useLockStore.getState().lockShot).toBe(false)
    })
  })

  describe('persistence', () => {
    it('persists lock state to localStorage', () => {
      useLockStore.getState().toggleLockOutfit()
      useLockStore.getState().toggleLockAppearance()

      const raw = localStorage.getItem(STORAGE_KEY)
      expect(raw).not.toBeNull()
      const parsed = JSON.parse(raw!)
      expect(parsed.state.lockOutfit).toBe(true)
      expect(parsed.state.lockAppearance).toBe(true)
      expect(parsed.state.lockShot).toBe(false)
    })
  })
})
