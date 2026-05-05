import { describe, it, expect } from 'vitest'
import { pickRandom, pickRandomN } from '../gachaUtils'

describe('gachaUtils', () => {
  describe('pickRandom', () => {
    it('returns an item from the array', () => {
      const arr = ['a', 'b', 'c']
      const result = pickRandom(arr)
      expect(arr).toContain(result)
    })

    it('works with single-item arrays', () => {
      const arr = ['only']
      expect(pickRandom(arr)).toBe('only')
    })

    it('works with objects', () => {
      const arr = [{ id: 1 }, { id: 2 }]
      const result = pickRandom(arr)
      expect(arr).toContain(result)
    })
  })

  describe('pickRandomN', () => {
    it('returns n items from the array', () => {
      const arr = [1, 2, 3, 4, 5]
      const result = pickRandomN(arr, 3)
      expect(result).toHaveLength(3)
      result.forEach((item) => expect(arr).toContain(item))
    })

    it('does not mutate original array', () => {
      const arr = [1, 2, 3]
      const original = [...arr]
      pickRandomN(arr, 2)
      expect(arr).toEqual(original)
    })

    it('returns all items if n exceeds array length', () => {
      const arr = [1, 2]
      const result = pickRandomN(arr, 5)
      expect(result).toHaveLength(2)
      expect(result).toContain(1)
      expect(result).toContain(2)
    })

    it('returns empty array for empty input', () => {
      const result = pickRandomN([], 3)
      expect(result).toEqual([])
    })

    it('returns empty array for n=0', () => {
      const arr = [1, 2, 3]
      const result = pickRandomN(arr, 0)
      expect(result).toEqual([])
    })
  })
})
