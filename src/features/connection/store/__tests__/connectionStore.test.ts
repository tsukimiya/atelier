import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

const STORAGE_KEY = 'atelier-connection'

type StoreType = typeof import('../connectionStore') extends { useConnectionStore: infer S } ? S : never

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

let useConnectionStore: StoreType

beforeEach(async () => {
  vi.stubGlobal('localStorage', createMockStorage())
  vi.resetModules()
  const mod = await import('../connectionStore')
  useConnectionStore = mod.useConnectionStore
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('connectionStore', () => {
  it('setServerUrl updates the URL', () => {
    useConnectionStore.getState().setServerUrl('http://example.com:7860')
    expect(useConnectionStore.getState().serverUrl).toBe('http://example.com:7860')
  })

  it('setConnected updates connection status', () => {
    useConnectionStore.getState().setConnected(true)
    expect(useConnectionStore.getState().isConnected).toBe(true)
  })

  it('setLastError stores error message', () => {
    useConnectionStore.getState().setLastError('Connection refused')
    expect(useConnectionStore.getState().lastError).toBe('Connection refused')
  })

  it('setLastError clears error when null', () => {
    useConnectionStore.getState().setLastError('Connection refused')
    useConnectionStore.getState().setLastError(null)
    expect(useConnectionStore.getState().lastError).toBeNull()
  })

  it('saveConnection adds URL to history', () => {
    useConnectionStore.getState().saveConnection('http://server1.com')
    expect(useConnectionStore.getState().connectionHistory).toContain('http://server1.com')
  })

  it('saveConnection deduplicates URLs', () => {
    const store = useConnectionStore.getState()
    store.saveConnection('http://server1.com')
    store.saveConnection('http://server2.com')
    store.saveConnection('http://server1.com')

    const history = useConnectionStore.getState().connectionHistory
    expect(history.filter((h) => h === 'http://server1.com')).toHaveLength(1)
    expect(history[0]).toBe('http://server1.com')
  })

  it('saveConnection caps history at 10 entries', () => {
    const store = useConnectionStore.getState()
    for (let i = 0; i < 15; i++) {
      store.saveConnection(`http://server${i}.com`)
    }
    expect(useConnectionStore.getState().connectionHistory).toHaveLength(10)
  })

  it('removeConnection removes URL from history', () => {
    const store = useConnectionStore.getState()
    store.saveConnection('http://server1.com')
    store.saveConnection('http://server2.com')
    store.removeConnection('http://server1.com')

    expect(useConnectionStore.getState().connectionHistory).not.toContain('http://server1.com')
    expect(useConnectionStore.getState().connectionHistory).toContain('http://server2.com')
  })

  it('persists state to localStorage', () => {
    useConnectionStore.getState().setServerUrl('http://persisted.com')
    useConnectionStore.getState().saveConnection('http://persisted.com')

    const raw = localStorage.getItem(STORAGE_KEY)
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!)
    expect(parsed.state.serverUrl).toBe('http://persisted.com')
    expect(parsed.state.connectionHistory).toContain('http://persisted.com')
  })

  it('rehydrates from localStorage after re-import', async () => {
    useConnectionStore.getState().setServerUrl('http://rehydrated.com')
    useConnectionStore.getState().setConnected(true)
    useConnectionStore.getState().saveConnection('http://rehydrated.com')

    vi.resetModules()
    const mod = await import('../connectionStore')
    const freshStore = mod.useConnectionStore

    expect(freshStore.getState().serverUrl).toBe('http://rehydrated.com')
    expect(freshStore.getState().isConnected).toBe(true)
    expect(freshStore.getState().connectionHistory).toContain('http://rehydrated.com')
  })
})
