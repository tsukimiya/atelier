import { describe, it, expect } from 'vitest'
import {
  weightTag,
  splitPromptChunks,
  normalizePromptText,
  dedupePromptText,
  mergePromptText,
} from '../utils/promptUtils'

describe('weightTag', () => {
  it('returns tag unchanged when weight is 1.0', () => {
    expect(weightTag('tag', 1.0)).toBe('tag')
  })

  it('wraps tag with weight when weight is 1.5', () => {
    expect(weightTag('tag', 1.5)).toBe('(tag:1.5)')
  })

  it('wraps tag with weight when weight is 0.3', () => {
    expect(weightTag('tag', 0.3)).toBe('(tag:0.3)')
  })
})

describe('splitPromptChunks', () => {
  it('splits simple comma-separated values', () => {
    expect(splitPromptChunks('a, b, c')).toEqual(['a', 'b', 'c'])
  })

  it('respects nested parentheses', () => {
    expect(splitPromptChunks('a, b, (c, d), e')).toEqual([
      'a',
      'b',
      '(c, d)',
      'e',
    ])
  })

  it('handles empty strings', () => {
    expect(splitPromptChunks('')).toEqual([])
  })

  it('trims whitespace around chunks', () => {
    expect(splitPromptChunks('  a  ,   b   ')).toEqual(['a', 'b'])
  })
})

describe('normalizePromptText', () => {
  it('trims whitespace and normalizes commas', () => {
    expect(normalizePromptText('  a, ,b  ,c ')).toBe('a, b, c')
  })

  it('collapses multiple commas', () => {
    expect(normalizePromptText('a,,,b')).toBe('a, b')
  })

  it('removes leading and trailing commas', () => {
    expect(normalizePromptText(',a,b,')).toBe('a, b')
  })
})

describe('dedupePromptText', () => {
  it('removes duplicate chunks case-insensitively', () => {
    expect(dedupePromptText('a, b, a, c')).toBe('a, b, c')
  })

  it('is case-insensitive', () => {
    expect(dedupePromptText('A, b, a, C')).toBe('a, b, c')
  })
})

describe('mergePromptText', () => {
  it('returns empty string when both inputs are empty', () => {
    expect(mergePromptText('', '')).toBe('')
  })

  it('returns non-empty input when one is empty', () => {
    expect(mergePromptText('a, b', '')).toBe('a, b')
    expect(mergePromptText('', 'c, d')).toBe('c, d')
  })

  it('deduplicates merged chunks', () => {
    expect(mergePromptText('a, b', 'b, c')).toBe('a, b, c')
  })
})
