import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ContentRatingLevel } from '@/features/content-rating/model/types'

export interface TagSelectionState {
  selectedGenre: string | null
  contentRating: ContentRatingLevel
  genreWeight: number
  selectedTags: Record<string, string[]>
  tagWeights: Record<string, number>
  showSelectedOnly: boolean
  searchFilter: string
  selectGenre: (genreId: string) => void
  setContentRating: (mode: ContentRatingLevel) => void
  setGenreWeight: (weight: number) => void
  toggleTag: (category: string, tag: string) => void
  setTagWeight: (category: string, tag: string, weight: number) => void
  clearCategory: (category: string) => void
  clearAll: () => void
  setShowSelectedOnly: (show: boolean) => void
  setSearchFilter: (filter: string) => void
}

const INITIAL_WEIGHT = 1.0

export const useTagStore = create<TagSelectionState>()(
  persist(
    (set) => ({
      selectedGenre: null,
      contentRating: 'general',
      genreWeight: 1.0,
      selectedTags: {},
      tagWeights: {},
      showSelectedOnly: false,
      searchFilter: '',
      selectGenre: (genreId) => set({ selectedGenre: genreId }),
      setContentRating: (mode) => set({ contentRating: mode }),
      setGenreWeight: (weight) =>
        set({ genreWeight: Math.max(0.5, Math.min(2.0, weight)) }),
      toggleTag: (category, tag) =>
        set((s) => {
          const current = s.selectedTags[category] ?? []
          const exists = current.includes(tag)
          const updated = exists
            ? current.filter((t) => t !== tag)
            : [...current, tag]
          const newSelectedTags = { ...s.selectedTags, [category]: updated }
          const newTagWeights = { ...s.tagWeights }
          if (exists) {
            delete newTagWeights[`${category}:${tag}`]
          } else {
            newTagWeights[`${category}:${tag}`] = INITIAL_WEIGHT
          }
          return { selectedTags: newSelectedTags, tagWeights: newTagWeights }
        }),
      setTagWeight: (category, tag, weight) =>
        set((s) => ({
          tagWeights: {
            ...s.tagWeights,
            [`${category}:${tag}`]: weight,
          },
        })),
      clearCategory: (category) =>
        set((s) => {
          const newSelectedTags = { ...s.selectedTags }
          delete newSelectedTags[category]
          const newTagWeights = { ...s.tagWeights }
          const prefix = `${category}:`
          for (const key of Object.keys(newTagWeights)) {
            if (key.startsWith(prefix)) {
              delete newTagWeights[key]
            }
          }
          return { selectedTags: newSelectedTags, tagWeights: newTagWeights }
        }),
      clearAll: () => set({ selectedTags: {}, tagWeights: {} }),
      setShowSelectedOnly: (show) => set({ showSelectedOnly: show }),
      setSearchFilter: (filter) => set({ searchFilter: filter }),
    }),
    { name: 'atelier-tags' },
  ),
)
