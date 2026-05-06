import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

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

let useGachaStore: typeof import('../gachaStore')['useGachaStore']

beforeEach(async () => {
  vi.stubGlobal('localStorage', createMockStorage())
  vi.resetModules()
  const mod = await import('../gachaStore')
  useGachaStore = mod.useGachaStore
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('gachaStore - dynamic selection', () => {
  it('starts with empty selection', () => {
    expect(useGachaStore.getState().selectedForDynamic).toEqual([])
  })

  it('toggleDynamicSelection adds tag', () => {
    useGachaStore.getState().toggleDynamicSelection('1girl')
    expect(useGachaStore.getState().selectedForDynamic).toEqual(['1girl'])
  })

  it('toggleDynamicSelection removes tag', () => {
    useGachaStore.getState().toggleDynamicSelection('1girl')
    useGachaStore.getState().toggleDynamicSelection('1girl')
    expect(useGachaStore.getState().selectedForDynamic).toEqual([])
  })

  it('clearDynamicSelection empties all', () => {
    useGachaStore.getState().toggleDynamicSelection('a')
    useGachaStore.getState().toggleDynamicSelection('b')
    useGachaStore.getState().clearDynamicSelection()
    expect(useGachaStore.getState().selectedForDynamic).toEqual([])
  })
})
