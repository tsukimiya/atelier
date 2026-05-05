import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import i18n from '@/i18n'

export interface UIState {
  activeTab: string
  sidebarOpen: boolean
  settingsPanelOpen: boolean
  language: 'ja' | 'en'
  setTab: (tab: string) => void
  toggleSidebar: () => void
  toggleSettings: () => void
  setLanguage: (lang: 'ja' | 'en') => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      activeTab: 'fashion',
      sidebarOpen: true,
      settingsPanelOpen: true,
      language: 'ja',
      setTab: (tab) => set({ activeTab: tab }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      toggleSettings: () => set((s) => ({ settingsPanelOpen: !s.settingsPanelOpen })),
      setLanguage: (lang) => {
        i18n.changeLanguage(lang)
        set({ language: lang })
      },
    }),
    { name: 'atelier-ui' },
  ),
)
