import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ConnectionState {
  serverUrl: string
  isConnected: boolean
  lastError: string | null
  connectionHistory: string[]
  setServerUrl: (url: string) => void
  setConnected: (connected: boolean) => void
  setLastError: (error: string | null) => void
  saveConnection: (url: string) => void
  removeConnection: (url: string) => void
}

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set) => ({
      serverUrl: 'http://localhost:7860',
      isConnected: false,
      lastError: null,
      connectionHistory: [],
      setServerUrl: (url) => set({ serverUrl: url }),
      setConnected: (connected) => set({ isConnected: connected }),
      setLastError: (error) => set({ lastError: error }),
      saveConnection: (url) =>
        set((s) => ({
          connectionHistory: [...new Set([url, ...s.connectionHistory])].slice(0, 10),
        })),
      removeConnection: (url) =>
        set((s) => ({
          connectionHistory: s.connectionHistory.filter((h) => h !== url),
        })),
    }),
    { name: 'atelier-connection' },
  ),
)
