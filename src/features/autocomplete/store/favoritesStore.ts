import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FavoritesState {
  favorites: string[]
  addFavorite: (tag: string) => void
  removeFavorite: (tag: string) => void
  isFavorite: (tag: string) => boolean
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      addFavorite: (tag) =>
        set((s) => ({ favorites: [...new Set([...s.favorites, tag])] })),
      removeFavorite: (tag) =>
        set((s) => ({ favorites: s.favorites.filter((t) => t !== tag) })),
      isFavorite: (tag) => get().favorites.includes(tag),
    }),
    { name: 'atelier-tag-favorites' },
  ),
)
