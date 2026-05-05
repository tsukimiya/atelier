import { describe, it, expect } from 'vitest'
import gyaru from '../genres/gyaru.json'
import casual from '../genres/casual.json'
import type { GenreData } from '@/shared/types/tags'

describe('genre tag data structure', () => {
  const genres: GenreData[] = [gyaru as GenreData, casual as GenreData]

  for (const genre of genres) {
    it(`${genre.id} has required string fields`, () => {
      expect(typeof genre.id).toBe('string')
      expect(typeof genre.name).toBe('string')
      expect(typeof genre.nameJa).toBe('string')
      expect(typeof genre.accent).toBe('string')
    })

    it(`${genre.id} has accent starting with #`, () => {
      expect(genre.accent).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })

    it(`${genre.id} has all outfit categories as arrays`, () => {
      const categories = ['tops', 'inners', 'outers', 'bottoms', 'socks', 'shoes', 'acc', 'bra', 'pants'] as const
      for (const cat of categories) {
        expect(Array.isArray(genre.tags[cat])).toBe(true)
      }
    })

    it(`${genre.id} has at least 5 items in tops`, () => {
      expect(genre.tags.tops.length).toBeGreaterThanOrEqual(5)
    })

    it(`${genre.id} every tag has a string t field`, () => {
      const categories = ['tops', 'inners', 'outers', 'bottoms', 'socks', 'shoes', 'acc'] as const
      for (const cat of categories) {
        for (const item of genre.tags[cat]) {
          expect(typeof item.t).toBe('string')
          expect(item.t.length).toBeGreaterThan(0)
        }
      }
    })
  }
})
