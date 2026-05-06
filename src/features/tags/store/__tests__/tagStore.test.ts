import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

const STORAGE_KEY = 'atelier-tags'

type StoreType = typeof import('../tagStore') extends { useTagStore: infer S } ? S : never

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

let useTagStore: StoreType

beforeEach(async () => {
  vi.stubGlobal('localStorage', createMockStorage())
  vi.resetModules()
  const mod = await import('../tagStore')
  useTagStore = mod.useTagStore
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('tagStore', () => {
  describe('selectGenre', () => {
    it('sets the selected genre', () => {
      useTagStore.getState().selectGenre('fantasy')
      expect(useTagStore.getState().selectedGenre).toBe('fantasy')
    })

    it('replaces the previously selected genre', () => {
      useTagStore.getState().selectGenre('fantasy')
      useTagStore.getState().selectGenre('sci-fi')
      expect(useTagStore.getState().selectedGenre).toBe('sci-fi')
    })
  })

  describe('toggleTag', () => {
    it('adds a tag to a category', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      expect(useTagStore.getState().selectedTags.character).toContain('elf')
    })

    it('removes a tag from a category on second toggle', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().toggleTag('character', 'elf')
      expect(useTagStore.getState().selectedTags.character).not.toContain('elf')
    })

    it('handles multiple tags in the same category', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().toggleTag('character', 'dwarf')
      expect(useTagStore.getState().selectedTags.character).toEqual(['elf', 'dwarf'])
    })

    it('sets initial weight when adding a tag', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      expect(useTagStore.getState().tagWeights['character:elf']).toBe(1.0)
    })

    it('removes weight when toggling a tag off', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().toggleTag('character', 'elf')
      expect(useTagStore.getState().tagWeights['character:elf']).toBeUndefined()
    })

    it('handles tags in multiple categories', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().toggleTag('clothing', 'dress')
      expect(useTagStore.getState().selectedTags.character).toContain('elf')
      expect(useTagStore.getState().selectedTags.clothing).toContain('dress')
    })
  })

  describe('setTagWeight', () => {
    it('sets weight for a tag', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().setTagWeight('character', 'elf', 1.5)
      expect(useTagStore.getState().tagWeights['character:elf']).toBe(1.5)
    })
  })

  describe('clearCategory', () => {
    it('removes all tags in a category', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().toggleTag('character', 'dwarf')
      useTagStore.getState().clearCategory('character')
      expect(useTagStore.getState().selectedTags.character).toBeUndefined()
    })

    it('removes weights for tags in the cleared category', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().toggleTag('clothing', 'dress')
      useTagStore.getState().clearCategory('character')
      expect(useTagStore.getState().tagWeights['character:elf']).toBeUndefined()
      expect(useTagStore.getState().tagWeights['clothing:dress']).toBe(1.0)
    })
  })

  describe('clearAll', () => {
    it('removes all tags and weights', () => {
      useTagStore.getState().toggleTag('character', 'elf')
      useTagStore.getState().toggleTag('clothing', 'dress')
      useTagStore.getState().setTagWeight('character', 'elf', 1.5)
      useTagStore.getState().clearAll()
      expect(useTagStore.getState().selectedTags).toEqual({})
      expect(useTagStore.getState().tagWeights).toEqual({})
    })
  })

  describe('setShowSelectedOnly', () => {
    it('sets filter flag', () => {
      useTagStore.getState().setShowSelectedOnly(true)
      expect(useTagStore.getState().showSelectedOnly).toBe(true)
    })
  })

  describe('setSearchFilter', () => {
    it('sets search text', () => {
      useTagStore.getState().setSearchFilter('elf')
      expect(useTagStore.getState().searchFilter).toBe('elf')
    })
  })

  describe('contentRating', () => {
    it('has general as default contentRating', () => {
      expect(useTagStore.getState().contentRating).toBe('general')
    })

    it('setContentRating updates rating', () => {
      useTagStore.getState().setContentRating('r18')
      expect(useTagStore.getState().contentRating).toBe('r18')
    })

    it('setContentRating accepts all valid levels', () => {
      const levels = ['general', 'r15', 'r18', 'tentacle'] as const
      for (const level of levels) {
        useTagStore.getState().setContentRating(level)
        expect(useTagStore.getState().contentRating).toBe(level)
      }
    })
  })

  describe('setGenreWeight', () => {
    it('clamps weight to 0.5-2.0 range', () => {
      useTagStore.getState().setGenreWeight(0.1)
      expect(useTagStore.getState().genreWeight).toBe(0.5)
      useTagStore.getState().setGenreWeight(3.0)
      expect(useTagStore.getState().genreWeight).toBe(2.0)
    })

    it('sets weight within valid range', () => {
      useTagStore.getState().setGenreWeight(1.5)
      expect(useTagStore.getState().genreWeight).toBe(1.5)
    })
  })

  describe('persistence', () => {
    it('persists tag state to localStorage', () => {
      useTagStore.getState().selectGenre('fantasy')
      useTagStore.getState().toggleTag('character', 'elf')

      const raw = localStorage.getItem(STORAGE_KEY)
      expect(raw).not.toBeNull()
      const parsed = JSON.parse(raw!)
      expect(parsed.state.selectedGenre).toBe('fantasy')
      expect(parsed.state.selectedTags.character).toContain('elf')
    })
  })
})
