import { describe, it, expect } from 'vitest'
import { dynBlock } from '../dynamicPrompts'

describe('dynBlock', () => {
  it('returns {A|B|C} for 2+ tags', () => {
    expect(dynBlock(['1girl', '2girls'])).toBe('{1girl|2girls}')
  })

  it('returns empty string for single tag', () => {
    expect(dynBlock(['only-one'])).toBe('')
  })

  it('removes duplicates', () => {
    expect(dynBlock(['1girl', '1girl', '2girls'])).toBe('{1girl|2girls}')
  })

  it('returns empty string for empty array', () => {
    expect(dynBlock([])).toBe('')
  })

  it('handles 3+ tags', () => {
    expect(dynBlock(['a', 'b', 'c'])).toBe('{a|b|c}')
  })
})
