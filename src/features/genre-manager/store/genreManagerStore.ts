import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GenreData, TagItem } from '@/shared/types/tags'
import type { GenreManagerState } from '../types'
import { importDataSchema, OUTFIT_CATEGORIES } from '../schemas'
import { useTagStore } from '@/features/tags/store/tagStore'

const STORAGE_KEY = 'atelier-genre-manager'
const STORAGE_WARN_BYTES = 4 * 1024 * 1024

const EMPTY_TAGS: GenreData['tags'] = {
  tops: [],
  inners: [],
  outers: [],
  bottoms: [],
  socks: [],
  shoes: [],
  acc: [],
  bra: [],
  pants: [],
}

function warnIfLarge(state: unknown): void {
  try {
    const size = JSON.stringify(state).length
    if (size > STORAGE_WARN_BYTES) {
      console.warn(
        '[atelier-genre-manager] カスタムデータが4MBを超えています。一部データを削除してください。',
      )
    }
  } catch {
    // ignore
  }
}

function createMinimalGenre(id: string): GenreData {
  return {
    id,
    name: id,
    nameJa: id,
    accent: '#CCCCCC',
    tags: structuredClone(EMPTY_TAGS),
  }
}

export const useGenreManagerStore = create<GenreManagerState>()(
  persist(
    (set, get) => ({
      version: 1,
      customGenres: {},
      deletedStaticGenreIds: [],
      customCommonTags: {},
      deletedCommonCategories: [],
      selectedManageGenreId: null,
      selectedManageTab: 'genre',

      addGenre: (genre) => {
        if (!genre.id) {
          console.warn('[genre-manager] addGenre: genre.id が空です')
          return
        }
        set((s) => {
          if (s.customGenres[genre.id]) {
            console.warn(
              `[genre-manager] addGenre: ジャンル "${genre.id}" は既に存在します`,
            )
            return s
          }
          const newState = {
            ...s,
            customGenres: { ...s.customGenres, [genre.id]: genre },
            deletedStaticGenreIds: s.deletedStaticGenreIds.filter(
              (g) => g !== genre.id,
            ),
          }
          warnIfLarge(newState)
          return newState
        })
      },

      updateGenre: (id, updates) => {
        set((s) => {
          const existing = s.customGenres[id]
          const updatedGenre = existing
            ? { ...existing, ...updates, id }
            : { ...createMinimalGenre(id), ...updates, id }
          const newState = {
            ...s,
            customGenres: {
              ...s.customGenres,
              [id]: updatedGenre as GenreData,
            },
            deletedStaticGenreIds: s.deletedStaticGenreIds.filter(
              (g) => g !== id,
            ),
          }
          warnIfLarge(newState)
          return newState
        })
      },

      deleteGenre: (id) => {
        set((s) => {
          const isCustom = id in s.customGenres
          let newState: typeof s

          if (isCustom) {
            const { [id]: _removed, ...rest } = s.customGenres
            void _removed
            newState = { ...s, customGenres: rest }
          } else if (!s.deletedStaticGenreIds.includes(id)) {
            newState = {
              ...s,
              deletedStaticGenreIds: [...s.deletedStaticGenreIds, id],
            }
          } else {
            newState = s
          }

          const tagStore = useTagStore.getState()
          if (tagStore.selectedGenre === id) {
            for (const cat of OUTFIT_CATEGORIES) {
              tagStore.clearCategory(cat.key)
            }
          }

          return newState
        })
      },

      resetGenre: (id) => {
        set((s) => {
          const { [id]: _removed, ...rest } = s.customGenres
          void _removed
          return {
            ...s,
            customGenres: rest,
            deletedStaticGenreIds: s.deletedStaticGenreIds.filter(
              (g) => g !== id,
            ),
          }
        })
      },

      addTag: (genreId, category, tag) => {
        set((s) => {
          let genre = s.customGenres[genreId]
          if (!genre) {
            genre = createMinimalGenre(genreId)
          }
          const categoryTags =
            genre.tags[category as keyof GenreData['tags']] ?? []
          const newGenre: GenreData = {
            ...genre,
            tags: {
              ...genre.tags,
              [category]: [...categoryTags, tag],
            },
          }
          const newState = {
            ...s,
            customGenres: { ...s.customGenres, [genreId]: newGenre },
          }
          warnIfLarge(newState)
          return newState
        })
      },

      updateTag: (genreId, category, tagIndex, tag) => {
        set((s) => {
          const genre = s.customGenres[genreId]
          if (!genre) {
            console.warn(
              `[genre-manager] updateTag: ジャンル "${genreId}" が見つかりません`,
            )
            return s
          }
          const categoryTags = [
            ...(genre.tags[category as keyof GenreData['tags']] ?? []),
          ]
          if (tagIndex < 0 || tagIndex >= categoryTags.length) {
            console.warn(
              `[genre-manager] updateTag: インデックス ${tagIndex} が範囲外です`,
            )
            return s
          }
          categoryTags[tagIndex] = tag
          const newGenre: GenreData = {
            ...genre,
            tags: {
              ...genre.tags,
              [category]: categoryTags,
            },
          }
          return {
            ...s,
            customGenres: { ...s.customGenres, [genreId]: newGenre },
          }
        })
      },

      deleteTag: (genreId, category, tagIndex) => {
        set((s) => {
          const genre = s.customGenres[genreId]
          if (!genre) {
            console.warn(
              `[genre-manager] deleteTag: ジャンル "${genreId}" が見つかりません`,
            )
            return s
          }
          const categoryTags = [
            ...(genre.tags[category as keyof GenreData['tags']] ?? []),
          ]
          if (tagIndex < 0 || tagIndex >= categoryTags.length) {
            console.warn(
              `[genre-manager] deleteTag: インデックス ${tagIndex} が範囲外です`,
            )
            return s
          }
          categoryTags.splice(tagIndex, 1)
          const newGenre: GenreData = {
            ...genre,
            tags: {
              ...genre.tags,
              [category]: categoryTags,
            },
          }
          return {
            ...s,
            customGenres: { ...s.customGenres, [genreId]: newGenre },
          }
        })
      },

      addCommonTag: (category, tag) => {
        set((s) => {
          const existing = s.customCommonTags[category] ?? []
          const newState = {
            ...s,
            customCommonTags: {
              ...s.customCommonTags,
              [category]: [...existing, tag],
            },
            deletedCommonCategories: s.deletedCommonCategories.filter(
              (c) => c !== category,
            ),
          }
          warnIfLarge(newState)
          return newState
        })
      },

      updateCommonTag: (category, tagIndex, tag) => {
        set((s) => {
          const existing = s.customCommonTags[category]
          if (!existing) {
            console.warn(
              `[genre-manager] updateCommonTag: カテゴリ "${category}" が見つかりません`,
            )
            return s
          }
          if (tagIndex < 0 || tagIndex >= existing.length) {
            console.warn(
              `[genre-manager] updateCommonTag: インデックス ${tagIndex} が範囲外です`,
            )
            return s
          }
          const updated = [...existing]
          updated[tagIndex] = tag
          return {
            ...s,
            customCommonTags: { ...s.customCommonTags, [category]: updated },
          }
        })
      },

      deleteCommonTag: (category, tagIndex) => {
        set((s) => {
          const existing = s.customCommonTags[category]
          if (!existing) {
            console.warn(
              `[genre-manager] deleteCommonTag: カテゴリ "${category}" が見つかりません`,
            )
            return s
          }
          if (tagIndex < 0 || tagIndex >= existing.length) {
            console.warn(
              `[genre-manager] deleteCommonTag: インデックス ${tagIndex} が範囲外です`,
            )
            return s
          }
          const updated = [...existing]
          updated.splice(tagIndex, 1)
          return {
            ...s,
            customCommonTags: { ...s.customCommonTags, [category]: updated },
          }
        })
      },

      resetCommonCategory: (category) => {
        set((s) => {
          const { [category]: _removed, ...rest } = s.customCommonTags
          void _removed
          return {
            ...s,
            customCommonTags: rest,
            deletedCommonCategories: s.deletedCommonCategories.filter(
              (c) => c !== category,
            ),
          }
        })
      },

      exportCustomData: () => {
        const s = get()
        return JSON.stringify(
          {
            version: s.version,
            customGenres: s.customGenres,
            deletedStaticGenreIds: s.deletedStaticGenreIds,
            customCommonTags: s.customCommonTags,
            deletedCommonCategories: s.deletedCommonCategories,
          },
          null,
          2,
        )
      },

      importCustomData: (json) => {
        try {
          const parsed = JSON.parse(json)
          const result = importDataSchema.safeParse(parsed)
          if (!result.success) {
            console.error(
              '[genre-manager] importCustomData: バリデーション失敗',
              result.error,
            )
            return
          }
          const data = result.data as {
            version: number
            customGenres: Record<string, GenreData>
            deletedStaticGenreIds: string[]
            customCommonTags: Record<string, TagItem[]>
            deletedCommonCategories: string[]
          }
          const {
            version,
            customGenres,
            deletedStaticGenreIds,
            customCommonTags,
            deletedCommonCategories,
          } = data
          const newState = {
            version,
            customGenres,
            deletedStaticGenreIds,
            customCommonTags,
            deletedCommonCategories,
          }
          warnIfLarge(newState)
          set(newState)
        } catch (e) {
          console.error(
            '[genre-manager] importCustomData: JSONパース失敗',
            e,
          )
        }
      },

      resetAll: () =>
        set({
          version: 1,
          customGenres: {},
          deletedStaticGenreIds: [],
          customCommonTags: {},
          deletedCommonCategories: [],
        }),

      selectManageGenre: (id) => set({ selectedManageGenreId: id }),

      setManageTab: (tab) => set({ selectedManageTab: tab }),
    }),
    { name: STORAGE_KEY },
  ),
)